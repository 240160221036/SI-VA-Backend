# Tugas Pertemuan 15 — Deployment dan Finalisasi Project

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, TypeScript, Docker (opsional) |

---

## 1. Fitur Kesiapan Production

- **Build Production (`npm run build`):** Mengompilasi TypeScript via `tsconfig.build.json` (`rewriteRelativeImportExtensions: true`) ke `dist/server.js`, dijalankan oleh `npm start` (`node dist/server.js`).
- **Validasi Environment (`src/config/env.ts`):** Memeriksa seluruh variabel saat startup dan menolak `NODE_ENV=production` tanpa `DATABASE_URL` atau `PORT` invalid.
- **Liveness (`/health`) & Readiness (`/ready`):** Memisahkan deteksi proses hidup (`200`) dari kesiapan database (`200` / `503`).
- **Graceful Shutdown (`server.ts`):** Menangani `SIGTERM` dan `SIGINT`, menutup HTTP server dengan batas waktu 10 detik, dan memutus koneksi Prisma ORM.
- **Preflight Check (`npm run preflight`):** Mengeluarkan laporan JSON (dengan URL database disamarkan) dan exit code `0`/`1`.
- **Docker Multi-Stage (`Dockerfile`, `compose.yaml`, `.dockerignore`):** Disertakan sebagai konfigurasi container siap pakai (berjalan di bawah `USER node` tanpa `devDependencies`). *Catatan: Pada komputer pengembangan lokal, Docker Engine / WSL belum terpasang sehingga pengujian build container belum dijalankan secara lokal.*

---

## 2. Cara Menjalankan

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init_deploy
npm run typecheck
npm test
npm run build
npm run preflight
npm start
```

