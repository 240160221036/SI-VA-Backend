# Tugas Pertemuan 11 — Keamanan Backend dan API

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa & Pengguna |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, `helmet`, `cors`, `express-rate-limit` |

---

## 1. Lapisan Keamanan yang Diterapkan

- **Security Headers (`helmet`):** Dipasang sebelum semua route agar header seperti `X-Content-Type-Options: nosniff` dan `X-Frame-Options` tetap terpasang bahkan pada respons `404`/`500`.
- **CORS Selektif (`cors`):** Mengizinkan hanya origin yang tercantum pada variabel lingkungan `CORS_ORIGIN`.
- **Rate Limiting (`express-rate-limit`):** Pembatasan laju permintaan global dan pembatasan lebih ketat pada `/auth/*` untuk mencegah brute-force (`429 Too Many Requests`).
- **Batas Ukuran Payload:** `express.json({ limit: "100kb" })` mengembalikan `413` bila melebihi batas.
- **Validasi Masukan & Query Terparameterisasi:** Pemeriksaan `typeof`, panjang min/maks, `Number.isSafeInteger`, serta seluruh akses SQLite lewat Prisma ORM tanpa penggabungan string SQL.
- **Request ID & Error Handler Aman:** Menyematkan header `X-Request-Id` serta tidak membocorkan stack trace / internal error ke client.

---

## 2. Cara Instalasi & Pengujian

```bash
npm install
cp .env.example .env
# Isi JWT_SECRET acak minimal 32 byte pada .env
npx prisma generate
npx prisma migrate dev --name init_security
npm run typecheck
npm test
npm start
```

---

## 3. Hasil Pengujian Keamanan Aktual (`npm run typecheck` & `npm test`)

- **`npm run typecheck`:** Lulus (exit code 0).
- **`npm test`:** **7 PASS, 0 FAIL**:

| No | Skenario Pengujian Keamanan | Hasil Aktual | Status |
|---:|:---|:---|:---:|
| 1 | `GET /health` Security Headers (`helmet`) & `X-Request-Id` | `200 OK`, `X-Content-Type-Options: nosniff`, tanpa `X-Powered-By` | **PASS** |
| 2 | CORS whitelist (`http://localhost:5173`) vs origin asing (`https://evil.test`) | Header ACAO dikirim hanya untuk whitelist | **PASS** |
| 3 | Body JSON rusak (`{broken`) | `400 Bad Request` tanpa bocoran stack trace `SyntaxError` | **PASS** |
| 4 | Payload melebihi `100kb` | `413 Payload Too Large` | **PASS** |
| 5 | Integer overflow (`2147483648`) & nama pendek (`"AB"`) | `400 Bad Request` | **PASS** |
| 6 | Query `angkatan=abc` & payload SQLi (`' OR '1'='1`) | Query invalid `400`; payload SQLi aman sebagai teks (`total: 0`) | **PASS** |
| 7 | Rate limiter berulang melebihi batas | `429 Too Many Requests` | **PASS** |

