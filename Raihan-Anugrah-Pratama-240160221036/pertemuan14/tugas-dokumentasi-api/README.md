# Tugas Pertemuan 14 — Dokumentasi API OpenAPI 3.1 dan Integrasi Client

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, OpenAPI 3.1 |

---

## 1. Fitur Dokumentasi & Integrasi Client

- **Spesifikasi OpenAPI 3.1 (`src/docs/openapi.ts`):** Mendefinisikan `info`, `servers`, `tags`, `paths`, `components.schemas` (`Mahasiswa`, `MahasiswaBaru`, `ResponsDaftarMahasiswa`, `ResponsMahasiswa`, `ResponsError`), `$ref`, header `X-Request-Id`, dan contoh request/response.
- **Endpoint `/openapi.json` & `/docs` (`src/routes/docs.routes.ts`):** Menyajikan JSON OpenAPI mentah (`Cache-Control: no-store`) dan halaman HTML ringkasan endpoint.
- **Pemeriksa Skema & Client Berbasis Kontrak (`src/docs/skema.ts`, `client.ts`):** Client memetakan template path OpenAPI, memeriksa status response terhadap kontrak, dan memvalidasi bentuk JSON body sebelum digunakan.

---

## 2. Cara Instalasi, Menjalankan, & Menguji

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init_docs
npm run typecheck
npm test
npm start
# Pada terminal lain untuk demo client:
npm run client
```

---

## 3. Alamat Dokumentasi & Hasil Pengujian Aktual

- **Spesifikasi OpenAPI JSON:** `http://localhost:3014/openapi.json`
- **Halaman Dokumentasi HTML:** `http://localhost:3014/docs`
- **`npm run typecheck`:** Lulus (exit code 0).
- **`npm test`:** **5 test lulus, 0 gagal** (2 suites: 3 unit test skema OpenAPI + 2 integration test `/openapi.json`, `/docs`, `POST`, `GET`, `400`, `404`).
- **Demo Client Berbasis Kontrak (`npm run client`):**
```text
=== DEMO INTEGRASI CLIENT BERBASIS KONTRAK OPENAPI ===
[1] GET /health -> 200
[2] POST /api/mahasiswa -> 201
[3] GET /api/mahasiswa?angkatan=2024 -> 200
[4] GET /api/mahasiswa/:nim -> 200
[5] POST /api/mahasiswa invalid -> 400
[6] DELETE /api/mahasiswa/:nim -> 204
SEMUA PANGGILAN SESUAI KONTRAK OPENAPI 3.1
```

