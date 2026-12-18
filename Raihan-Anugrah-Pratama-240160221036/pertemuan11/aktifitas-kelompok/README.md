# Aktivitas Kelompok — Pertemuan 11
## Security Checklist API Sistem Informasi Akademik

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 11 — Keamanan Backend dan API |
| **Domain Kelompok** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## Security Checklist & Pembuktian Pengujian (`curl`)

| No | Item Checklist | Risiko yang Dicegah | Konfigurasi / Implementasi | Perintah `curl` Pembuktian Penolakan |
|---:|:---|:---|:---|:---|
| 1 | Validasi input body (`typeof`, panjang, rentang) | Data korup, `NaN`, tipe tidak terduga | `validasiDataMahasiswa` memeriksa tipe string/int sebelum konversi | `curl -i -X POST http://localhost:3011/api/mahasiswa -H "Content-Type: application/json" -d '{"nim":"","nama":"A","prodi":"","angkatan":2024}'` -> `400` |
| 2 | Validasi parameter & query + batas integer DB | Error database internal akibat overflow (`2147483648`) atau `NaN` | `Number.isSafeInteger(val) && val >= 2000 && val <= 2100` | `curl -i "http://localhost:3011/api/mahasiswa?angkatan=abc"` -> `400` |
| 3 | Query terparameterisasi via Prisma ORM | SQL Injection (`' OR '1'='1`) | Seluruh query lewat `prisma.mahasiswa.findMany({ where })` tanpa interpolasi SQL | `curl -i "http://localhost:3011/api/mahasiswa?prodi=' OR '1'='1"` -> `200` (diperlakukan sebagai teks literal, tabel aman, hasil `[]`) |
| 4 | Security Headers (`helmet`) dipasang paling awal | Clickjacking, MIME sniffing, informasi `X-Powered-By` | `app.use(helmet())` & `app.disable("x-powered-by")` sebelum semua route | `curl -i http://localhost:3011/health` -> Header `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, tanpa `X-Powered-By` |
| 5 | CORS selektif berbasis daftar origin (`CORS_ORIGIN`) | Cross-origin abuse oleh situs tidak dipercaya | `cors({ origin: (origin, cb) => cb(null, !origin \|\| daftarIzin.includes(origin)) })` | `curl -i -H "Origin: https://evil.test" http://localhost:3011/health` -> Tidak ada header `Access-Control-Allow-Origin` |
| 6 | Rate Limiting global & ketat pada write/auth | Resource exhaustion (DoS) & brute-force login | `express-rate-limit` mengembalikan `429 Too Many Requests` | Loop 26 request ke `GET /health` atau >5 `POST /auth/login` -> `429` |
| 7 | Batas ukuran body JSON (`limit: "100kb"`) | Memory exhaustion akibat payload sangat besar | `express.json({ limit: "100kb" })` | Kirim body > 100 KB -> `413 Payload Too Large` |
| 8 | Error Handler aman tanpa kebocoran internal | Error disclosure (stack trace / skema SQLite bocor) | Error handler hanya mengembalikan pesan aman & `X-Request-Id` | `curl -i -X POST http://localhost:3011/api/mahasiswa -H "Content-Type: application/json" -d '{broken'` -> `400` tanpa stack trace |
| 9 | Endpoint sensitif memakai Auth + RBAC + secret dari env | Broken access control & kebocoran secret di repo | `autentikasiWajib`, `periksaRole`, `JWT_SECRET` di `.env` (di-`.gitignore`) | `curl -i http://localhost:3011/api/mahasiswa` tanpa Bearer token -> `401` |

