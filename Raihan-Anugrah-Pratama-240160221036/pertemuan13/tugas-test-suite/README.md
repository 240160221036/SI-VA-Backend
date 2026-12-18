# Tugas Pertemuan 13 — Testing REST API (Unit & Integration Suite)

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa & Auth |
| **Test Runner** | `node:test` dan `node:assert/strict` (Node.js 24 built-in) |

---

## 1. Struktur Test Suite

- `tests/unit/validasi.test.ts`: Menguji fungsi validasi murni (`validasiDataMahasiswa`, `validasiPatchMahasiswa`, `validasiFilterMahasiswa`, `validasiNimParam`) tanpa menyalakan server atau database.
- `tests/integration/mahasiswa.test.ts`: Menguji seluruh alur HTTP pada port `0` (`app.listen(0, "127.0.0.1")`) mencakup `/health`, `/auth/register`, `/auth/login`, `/api/mahasiswa` (`GET`, `POST`, `PATCH`, `DELETE`), authentication `401`, RBAC `403`, validasi `400`, duplikat `409`, `404`, serta korelasi `X-Request-Id`.
- `tests/helpers.ts`: Utilitas isolasi database (`beforeEach` membersihkan tabel agar deterministik) dan provisioning token uji.

---

## 2. Cara Menjalankan

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init_testing
npm run typecheck
npm test
```

## 3. Hasil Pengujian Aktual

- **Unit Tests:** 5 test lulus, 0 gagal.
- **Integration Tests:** 10 test lulus, 0 gagal.
- **Total:** 15 test lulus, 0 gagal, dan dapat dijalankan berulang secara deterministik.

