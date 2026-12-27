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

---

## 3. Hasil Pengujian & Contoh Baris Log JSON Aktual

- **`npm run typecheck`:** Lulus (exit code 0).
- **`npm test`:** **6 PASS, 0 FAIL**:
  1. `bacaKonfigurasi` melaporkan seluruh error konfigurasi sekaligus (`PORT`, `NODE_ENV`, `JWT_SECRET`).
  2. `GET /health` mengembalikan `200` dengan `X-Request-Id` identik pada header dan body JSON.
  3. Duplikat NIM (`Prisma P2002`) -> `409 CONFLICT` + `requestId`.
  4. Update NIM tidak ada (`Prisma P2025`) -> `404 NOT_FOUND`.
  5. Endpoint asing (`GET /tidak-ada`) -> `404 NOT_FOUND` + `requestId`.
  6. Body JSON rusak (`{broken`) -> `400 VALIDATION_ERROR`.

Contoh baris log JSON terstruktur pada `stderr` saat pengujian aktual:
```json
{"waktu":"2026-12-27T14:37:13.212Z","tingkat":"warn","pesan":"request ditolak","requestId":"06e67307-8434-4b49-9c25-5dbc3679687d","statusCode":409,"code":"CONFLICT","errorName":"PrismaClientKnownRequestError"}
{"waktu":"2026-12-27T14:37:13.219Z","tingkat":"warn","pesan":"request ditolak","requestId":"138c3626-27ac-4244-84c9-3922ba64c026","statusCode":404,"code":"NOT_FOUND","errorName":"PrismaClientKnownRequestError"}
{"waktu":"2026-12-27T14:37:13.227Z","tingkat":"warn","pesan":"request ditolak","requestId":"870c6599-6621-4af7-a92f-04f9ab808810","statusCode":400,"code":"VALIDATION_ERROR","errorName":"SyntaxError"}
```

