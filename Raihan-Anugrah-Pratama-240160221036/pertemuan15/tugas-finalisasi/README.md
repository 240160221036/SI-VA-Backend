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

---

## 3. Hasil Pengujian Aktual (`typecheck`, `test`, `build`, `preflight`, & `SIGTERM`)

- **`npm run typecheck`:** Lulus (exit code 0).
- **`npm test`:** **7 test lulus, 0 gagal** (3 suites: unit konfigurasi, unit kesiapan, dan integrasi `/health`, `/ready`, CRUD mahasiswa).
- **`npm run build`:** Lulus, menghasilkan `dist/server.js`.
- **`npm run preflight` (development):** Lulus dengan exit code `0` (`buildSiap: true`, `masalah: []`).
- **`NODE_ENV=production DATABASE_URL="" npm run preflight`:** Mengembalikan exit code `1` dengan pesan `"DATABASE_URL wajib diisi ketika NODE_ENV=production"`.
- **Verifikasi `dist/server.js` & `SIGTERM` Graceful Shutdown:**
```json
{"waktu":"2026-12-27T14:38:27.135Z","tingkat":"info","pesan":"Sistem Informasi Akademik API berjalan","port":3115,"lingkungan":"production","databaseUrl":"file:./prisma/dev.db"}
{"waktu":"2026-12-27T14:38:27.724Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
{"waktu":"2026-12-27T14:38:27.727Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
```

