# SIAKAD API Manajemen Data Mahasiswa — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Raihan Anugrah Pratama |
| NIM | 240160221036 |
| Kelas | SI-VA |
| Lokasi folder | `Raihan-Anugrah-Pratama-240160221036/UAS/` pada branch `240160221036` |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan data akademik mahasiswa (NIM, nama, program studi, dan angkatan) serta akun pengguna masih rentan jika dilakukan tanpa validasi tipe yang ketat, tanpa mekanisme autentikasi/otorisasi berbasis role, serta tanpa kontrak API dan logging operasional yang terstandar.
- **Pengguna atau pihak yang dilayani:** Administrator akademik, dosen pengampu, staf tata usaha, dan mahasiswa.
- **Tujuan aplikasi:** Menyediakan REST API Sistem Informasi Akademik (SIAKAD) untuk mengelola registrasi pengguna, autentikasi JWT berbasis role (RBAC), serta operasi CRUD & pencarian data mahasiswa secara persisten di SQLite melalui Prisma ORM.
- **Batasan project:** Belum mencakup manajemen relasi Kartu Rencana Studi (KRS)/Mata Kuliah, refresh token dengan revocation list/blacklist, dan penyimpanan rate-limiter masih in-memory untuk satu instance proses.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Dimulai dari pengenalan HTTP/REST (`node:http`), JavaScript modern (`async/await`, `Promise.all`), modul ESM & filesystem, Express.js routing/middleware, perancangan kontrak RESTful API mahasiswa, integrasi SQLite dengan Prisma ORM 7, hingga refactoring ke pola arsitektur berlapis (`routes` -> `controller` -> `service`).
- **Pertemuan 8 — Mini project:** Mini project UTS (`uts/240160221036-Raihan`) membangun REST API Manajemen Data Mahasiswa persisten berbasis Express 5 dan Prisma 7. Final project UAS ini melanjutkan dan menyempurnakan domain Sistem Informasi Akademik tersebut.
- **Pertemuan 9–15 — Pengembangan:** Dilengkapi sistem autentikasi register/login dengan `scrypt` password hashing + `timingSafeEqual` (P9), penerbitan JWT `HS256` & RBAC per role (`admin`, `dosen`, `staf`, `mahasiswa`) (P10), security hardening (`helmet`, CORS whitelist, `express-rate-limit`, batas body 100 KB) (P11), error handling terpusat `AppError` + pemetaan Prisma `P2002`/`P2025` + logging JSON ber-redaksi dan `X-Request-Id` (P12), unit & integration test suite dengan `node:test` (P13), kontrak OpenAPI 3.1 pada `/openapi.json` & `/docs` (P14), serta build `dist/server.js`, `/health`, `/ready`, preflight check, dan konfigurasi Docker opsional (P15).

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi akun pengguna dengan hashing `scrypt` + salt acak 16 byte dan validasi NIM/email unik.
  - Login dengan verifikasi `timingSafeEqual` yang menerbitkan JWT Access Token (`HS256`, masa berlaku `15m`).
  - Otorisasi berbasis role (RBAC) untuk `admin`, `dosen`, `staf`, dan `mahasiswa`.
  - CRUD lengkap dan filter data mahasiswa (`GET /api/mahasiswa?prodi=...&angkatan=...`, `GET /api/mahasiswa/:nim`, `POST`, `PATCH`, `DELETE`).
  - Keamanan HTTP (`helmet`, CORS whitelist, rate limiting, batas body 100 KB), logging JSON terstruktur dengan redaksi secret dan korelasi `X-Request-Id`, graceful shutdown, serta halaman `/docs` & `/openapi.json`.
- **Teknologi:** Node.js v24.21.0 (`>=22.12.0`), TypeScript 7, Express.js 5, Prisma ORM 7 (`@prisma/adapter-better-sqlite3` & `better-sqlite3`), SQLite, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`.
- **Prasyarat:** Node.js `>=22.12.0` dan npm. Database menggunakan SQLite lokal sehingga tidak memerlukan server database terpisah.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js `>=22.12.0` dan npm tersedia.
2. Pasang dependency:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` acak minimal 32 byte (jangan commit `.env`):

   ```bash
   # PowerShell:
   Copy-Item .env.example .env
   # Bash:
   cp .env.example .env

   # Buat secret acak 32 byte:
   node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(32).toString('hex'));"
   ```

4. Siapkan Prisma Client, database SQLite, dan data awal (seed):

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```

5. Jalankan pemeriksaan tipe, seluruh test suite, build production, dan preflight check:

   ```bash
   npm run typecheck
   npm test
   npm run build
   npm run preflight
   ```

6. Jalankan aplikasi dari hasil build (`dist/server.js`):

   ```bash
   npm start
   ```

   Pada terminal lain, verifikasi kontrak dasar menggunakan skrip daftar periksa:

   ```bash
   npm run verify
   ```

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `NODE_ENV` | Mode runtime (`development`, `test`, atau `production`) | Tidak |
| `PORT` | Port HTTP server (default: `3016`) | Tidak |
| `APP_NAME` | Nama aplikasi pada log startup | Tidak |
| `APP_VERSION` | Versi aplikasi pada `/health` dan `/ready` | Tidak |
| `LOG_LEVEL` | Tingkat log minimum (`debug`, `info`, `warn`, `error`) | Tidak |
| `DATABASE_URL` | Lokasi SQLite (`file:./prisma/dev.db`); wajib diisi pada `production` | Ya (di production) |
| `CORS_ORIGIN` | Daftar origin CORS yang diizinkan, dipisahkan koma | Tidak |
| `JWT_SECRET` | Secret penandatanganan JWT minimal 32 byte | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku access token JWT (default: `15m`) | Tidak |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limit dalam milidetik (default: `15000`) | Tidak |
| `RATE_LIMIT_MAX` | Batas maksimum request per IP per jendela (default: `100`) | Tidak |

Jangan cantumkan nilai secret pada tabel ini. Nilai lokal diatur pada `.env`, sedangkan `.env.example` hanya berisi contoh non-rahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/health` | Publik | Liveness probe status proses aplikasi | `200` |
| `GET` | `/ready` | Publik | Readiness probe konfigurasi dan koneksi database SQLite | `200`, `503` |
| `GET` | `/openapi.json` | Publik | Dokumen spesifikasi OpenAPI 3.1.0 | `200` |
| `GET` | `/docs` | Publik | Halaman dokumentasi HTML API | `200` |
| `POST` | `/api/auth/register` | Publik | Mendaftarkan akun baru (role dipaksa `mahasiswa`) | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Publik | Verifikasi kredensial & menerbitkan JWT | `200`, `400`, `401` |
| `GET` | `/api/auth/me` | Bearer JWT (semua role) | Mengambil profil akun terautentikasi | `200`, `401` |
| `GET` | `/api/mahasiswa` | Bearer JWT (`admin`, `dosen`, `staf`, `mahasiswa`) | Daftar mahasiswa & filter `prodi`/`angkatan` | `200`, `400`, `401` |
| `GET` | `/api/mahasiswa/:nim` | Bearer JWT (`admin`, `dosen`, `staf`, `mahasiswa`) | Detail mahasiswa berdasarkan NIM | `200`, `400`, `401`, `404` |
| `POST` | `/api/mahasiswa` | Bearer JWT (`admin`, `dosen`, `staf`) | Menambahkan mahasiswa baru | `201`, `400`, `401`, `403`, `409` |
| `PATCH` | `/api/mahasiswa/:nim` | Bearer JWT (`admin`, `dosen`, `staf`) | Memperbarui sebagian data mahasiswa | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/api/mahasiswa/:nim` | Bearer JWT (`admin`, `staf`) | Menghapus data mahasiswa | `204`, `400`, `401`, `403`, `404` |

Dokumentasi API: [`docs/openapi.yaml`](./docs/openapi.yaml), serta disajikan langsung melalui `GET /openapi.json` dan `GET /docs`.

## Struktur dan Arsitektur

Setiap request HTTP masuk melalui lapisan keamanan dan observabilitas (`helmet`, `beriRequestId`, `catatAkses`, `cors`, `rateLimit`, `express.json`), diteruskan ke Express Router, melewati middleware autentikasi & otorisasi (`autentikasiWajib`, `periksaRole`), lalu masuk ke Controller untuk validasi masukan (`src/validation/`), diteruskan ke Service untuk aturan bisnis dan query Prisma ORM ke SQLite. Seluruh kegagalan diarahkan ke error handler terpusat (`src/errors/error-handler.ts`) agar menghasilkan format JSON dan `requestId` yang konsisten.

```mermaid
flowchart LR
    Client["Client"] --> Security["Security & RequestId<br/>helmet, cors, rateLimit, X-Request-Id"]
    Security --> Router["Express Router"]
    Router --> Auth["Auth & RBAC Middleware<br/>autentikasiWajib, periksaRole"]
    Auth --> Validation["Validation Layer<br/>typeof & range checks"]
    Validation --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> Prisma["Prisma ORM 7"]
    Prisma --> Database[("SQLite")]
    Database --> Prisma
    Prisma --> Service
    Service --> Controller
    Controller --> Success["Success JSON + requestId"]
    Validation -. error .-> ErrorHandler["Central Error Handler"]
    Auth -. error .-> ErrorHandler
    Controller -. error .-> ErrorHandler
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error JSON + code + requestId"]
```

## Pengujian

Pengujian dijalankan langsung terhadap aplikasi UAS menggunakan `node:test`, `tsc`, Prisma CLI, serta skrip `preflight` dan `daftar-periksa`:

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm run typecheck` (`tsc --noEmit`) | Lulus (exit code 0, tanpa error TypeScript) |
| `npm test` (`tests/unit/*.test.ts` & `tests/integration/api.test.ts`) | **14 test lulus, 0 gagal** across 4 suites (`Validasi UAS`, `Konfigurasi & Redaksi Log`, `Kontrak OpenAPI`, `Integration End-to-End`) |
| `npm run build` (`tsc -p tsconfig.build.json`) | Lulus, menghasilkan `dist/server.js` dan modul terkompilasi |
| `npm run db:seed` | Lulus, mengisi 4 akun pengguna & 3 data mahasiswa di SQLite |
| `npm run preflight` (`NODE_ENV=production`) | Lulus (exit code 0, `buildSiap: true`, `masalah: []`) |
| `npm start` + `npm run verify` (`scripts/daftar-periksa.ts`) | **5 lulus, 0 gagal** (`/health` 200, `/ready` 200, `/openapi.json` 200, `/api/mahasiswa` unauth 401, `/tidak-ada` 404 + `requestId`) |
| Skenario positif & negatif pada test integrasi | `POST /api/mahasiswa` dosen `201`, `POST` duplikat `409 CONFLICT`, `POST` oleh mahasiswa `403 FORBIDDEN`, `DELETE` oleh staf `204`, akses ulang `404 NOT_FOUND`, JSON rusak `400 VALIDATION_ERROR` |

## Keamanan dan Keandalan

- **Validasi:** Validasi input di `src/validation/auth.validation.ts` dan `src/validation/mahasiswa.validation.ts` menggunakan gerbang `typeof` dan batas panjang/rentang aman sebelum operasi Prisma. Seluruh pesan kesalahan dikumpulkan dalam satu response `400 VALIDATION_ERROR` dengan `details`.
- **Authentication/authorization:** Password di-hash menggunakan `scrypt` dengan salt acak 16 byte dan diverifikasi memakai `timingSafeEqual`. Endpoint `/api/auth/register` selalu memaksa role `mahasiswa`. Token JWT (`HS256`, `15m`) diverifikasi di `autentikasiWajib` (`401`), sedangkan hak akses endpoint dibatasi oleh `periksaRole` (`403`).
- **Error handling dan logging:** Seluruh error dipetakan oleh `errorHandler` menjadi `{ success: false, code, message, details?, requestId }` tanpa membocorkan stack trace ke client. Log dicatat dalam format JSON per baris lengkap dengan redaksi `[REDACTED]` untuk field sensitif (`password`, `token`, `authorization`, `jwt_secret`).
- **Health check:** `GET /health` memeriksa liveness proses, sedangkan `GET /ready` memeriksa validitas konfigurasi dan konektivitas database SQLite (`SELECT 1`) dengan status `200` atau `503`.
- **Rahasia:** `JWT_SECRET`, `DATABASE_URL`, dan konfigurasi runtime dibaca dari environment variable (`src/config/env.ts`), divalidasi saat startup, dan `.env` dikecualikan melalui `.gitignore`.

## Deployment (Opsional)

Konfigurasi container multi-stage disediakan pada `Dockerfile`, `.dockerignore`, dan `compose.yaml` menggunakan node user non-root (`USER node`). Namun, pada lingkungan pengembangan Windows saat ini Docker Engine / Docker CLI dan WSL belum terpasang, sehingga build dan eksekusi container Docker belum dijalankan dan aplikasi diverifikasi secara langsung menggunakan build production lokal (`npm run build` dan `npm start`).

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Memisahkan lapisan konfigurasi env (`src/config/env.ts`), koneksi database lazy singleton (`src/config/client.ts`), validasi input (`src/validation/`), error terpusat (`src/errors/`), controller, dan service, serta menyimpan data menggunakan SQLite + Prisma ORM 7.
- **Alasan:** Pemisahan ini menjaga agar skrip CLI seperti `prisma/seed.ts` dapat berkomunikasi dengan database tanpa bergantung pada variabel web server seperti `JWT_SECRET`, sementara aplikasi server tetap melakukan validasi fail-fast saat startup dan seluruh logika validasi dapat diuji unit secara terpisah tanpa menyalakan HTTP server.
- **Konsekuensi atau batasan:** Menggunakan SQLite lokal sangat memudahkan eksekusi ulang tanpa layanan database eksternal, namun belum cocok untuk horizontal scaling multi-instance; selain itu access token berumur 15 menit belum dilengkapi mekanisme refresh token maupun blacklist pencabutan token sebelum masa berlakunya habis.
- **Perbaikan berikutnya:** Menambahkan resource relasi `MataKuliah` dan `KRS`, dukungan refresh token yang tersimpan di database, serta migrasi penyimpanan rate-limiter ke store eksternal bila dijalankan pada banyak instance.

## Penggunaan AI

Bantuan asisten AI digunakan untuk merangkum keterkaitan materi Pertemuan 8–15 ke dalam struktur kode modular, menyusun draf awal spesifikasi OpenAPI 3.1, serta menghasilkan kasus uji unit dan integrasi. Seluruh kode, migrasi Prisma, skrip preflight, dan kontrak endpoint telah diperiksa ulang, dikompilasi, dan diuji eksekusi secara langsung terhadap server aktual pada workspace ini.
