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

