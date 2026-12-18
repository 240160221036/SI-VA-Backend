# Tugas Pertemuan 12 — Error Handling, Logging Terstruktur, dan Konfigurasi

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa & Pengguna |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite |

---

## 1. Komponen Ketahanan Operasional

- **Konfigurasi Environment (`src/config/env.ts`):** Membaca dan memvalidasi `NODE_ENV`, `PORT`, `DATABASE_URL`, `LOG_LEVEL`, `CORS_ORIGIN`, dan `JWT_SECRET` saat startup lalu membekukannya dengan `Object.freeze`. Kesalahan konfigurasi melemparkan `KonfigurasiError` berisi daftar seluruh masalah sekaligus.
- **Logger JSON Terstruktur (`src/logger/logger.ts`):** Menulis 1 baris JSON per log ke `stdout` (`debug`/`info`) atau `stderr` (`warn`/`error`) dengan redaksi otomatis `[REDACTED]` untuk kunci sensitif (`password`, `token`, `authorization`, `jwt_secret`).
- **Kelas Error & Error Handler Terpusat (`src/errors/`):** `AppError` (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`), pemetaan otomatis error Prisma `P2002` (`409`) & `P2025` (`404`), body parser (`400`/`413`), tanpa membocorkan stack trace ke client.
- **Korelasi Request & Graceful Shutdown:** Header `X-Request-Id`, pencatatan `durasiMs`, serta penanganan `SIGTERM`/`SIGINT` dengan batas waktu 10 detik dan penutupan koneksi Prisma.

---

## 2. Cara Instalasi & Menjalankan

```bash
npm install
cp .env.example .env
# Isi JWT_SECRET acak minimal 32 byte pada .env
npx prisma generate
npx prisma migrate dev --name init_resilience
npm run typecheck
npm test
npm start
```

