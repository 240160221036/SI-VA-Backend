# Aktivitas Kelompok — Pertemuan 15
## Kesiapan Deployment, Preflight Check, Liveness vs Readiness, & Dockerization

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 15 — Deployment dan Finalisasi Project |
| **Domain Kelompok** | Sistem Informasi Akademik — API Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## 1. Daftar Periksa Kesiapan Production

| No | Aspek Finalisasi | Implementasi Kelompok 8 | Tujuan Teknis |
|---:|:---|:---|:---|
| 1 | **Build TypeScript** | `tsconfig.build.json` (`rewriteRelativeImportExtensions: true`, `outDir: "dist"`) | Menghasilkan `dist/server.js` yang berjalan via `node dist/server.js` tanpa `--experimental-strip-types` |
| 2 | **Validasi Konfigurasi** | `bacaKonfigurasi(env)` + `KonfigurasiError` + `Object.freeze` | Memeriksa seluruh env sekaligus saat startup dan menolak `NODE_ENV`/`PORT`/`DATABASE_URL` invalid |
| 3 | **Liveness (`/health`) vs Readiness (`/ready`)** | `/health` cek proses hidup (`200`), `/ready` cek konfigurasi & kesiapan (`200` / `503`) | Orchestrator tidak me-restart instance yang masih hidup saat dependency sementara terganggu |
| 4 | **Graceful Shutdown** | Penanganan `SIGTERM` & `SIGINT` dengan `server.close()` dan timeout 10 detik | Tidak memutus request aktif saat container/platform melakukan rolling update |
| 5 | **Preflight Script** | `scripts/preflight.ts` mengembalikan JSON ringkasan & exit code `0`/`1` + `samarkanDatabaseUrl` | Menghentikan CI/CD pipeline bila konfigurasi atau `dist/` belum siap |
| 6 | **Docker Multi-Stage & Compose** | `Dockerfile` (`build` -> `npm prune --omit=dev` -> `runtime` `USER node`), `.dockerignore`, `compose.yaml` | Image minimal tanpa devDependencies & berjalan tanpa hak akses `root` |

