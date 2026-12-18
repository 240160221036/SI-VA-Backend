# Aktivitas Kelompok — Pertemuan 13
## Peta Kasus Uji REST API Sistem Informasi Akademik

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 13 — Testing REST API |
| **Domain Kelompok** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## Peta Kasus Uji Terisolasi (Unit, Integrasi, & Kontrak Response)

| Endpoint | Kasus Positif | Kasus Negatif Client 1 | Kasus Negatif Client 2 | Kondisi Server / DB | Assertion Kontrak Utama |
|:---|:---|:---|:---|:---|:---|
| `GET /health` | Status DB & API normal (`200`) | - | - | Koneksi SQLite gagal (`500 INTERNAL`) | `status`, `success`, `X-Request-Id === body.requestId` |
| `POST /auth/register` | Registrasi valid dengan role default `mahasiswa` (`201`) | Input kosong/format salah (`400 VALIDATION_ERROR`) | Client mengirim field `role` (`400 VALIDATION_ERROR`) | Email/NIM duplikat `P2002` (`409 CONFLICT`) | `status`, `code`, `details`, `passwordHash` tidak ada di response |
| `POST /auth/login` | Email & password cocok menghasilkan token JWT (`200`) | Password salah (`401 UNAUTHORIZED`) | Email tidak terdaftar (`401 UNAUTHORIZED`) | Secret environment belum siap | `status`, `code`, pesan identik, `token` bertipe string |
| `GET /api/mahasiswa` | Mengembalikan daftar + filter `prodi`/`angkatan` (`200`) | Tanpa token Bearer (`401 UNAUTHORIZED`) | Query `angkatan=abc` (`400 VALIDATION_ERROR`) | Query terparameterisasi aman terhadap SQLi | `status`, `success`, `data.items`, `requestId` |
| `GET /api/mahasiswa/:nim` | Mengembalikan detail mahasiswa per NIM (`200`) | Parameter `nim` tidak valid (`400 VALIDATION_ERROR`) | NIM tidak ditemukan (`404 NOT_FOUND`) | Koneksi DB error (`500 INTERNAL`) | `status`, `code`, `requestId` |
| `POST /api/mahasiswa` | Role `dosen`/`staf`/`admin` menambah data (`201`) | Role `mahasiswa` mencoba menulis (`403 FORBIDDEN`) | Field wajib kosong / body JSON rusak (`400 VALIDATION_ERROR`) | NIM duplikat `P2002` (`409 CONFLICT`) | `status`, `code`, `details`, `data.nim`, `requestId` |
| `PATCH /api/mahasiswa/:nim` | Update sebagian field berhasil (`200`) | Body kosong tanpa field (`400 VALIDATION_ERROR`) | NIM tidak ada `P2025` (`404 NOT_FOUND`) | Error DB (`500 INTERNAL`) | `status`, `code`, `requestId` |
| `DELETE /api/mahasiswa/:nim` | Role `admin`/`staf` menghapus data (`204`) | Role `mahasiswa`/`dosen` mencoba hapus (`403 FORBIDDEN`) | NIM tidak ditemukan (`404 NOT_FOUND`) | Error DB (`500 INTERNAL`) | `status` `204` tanpa body / `404 NOT_FOUND` |

