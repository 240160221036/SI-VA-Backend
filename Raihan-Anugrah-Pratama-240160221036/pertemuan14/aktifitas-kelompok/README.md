# Aktivitas Kelompok — Pertemuan 14
## Perancangan Kontrak API OpenAPI 3.1 Sistem Informasi Akademik

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 14 — Dokumentasi API dan Integrasi Client |
| **Domain Kelompok** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## 1. Komponen Skema Bersama (`components.schemas`)

| Nama Skema | Tipe | Field Wajib | Keterangan |
|:---|:---|:---|:---|
| `Mahasiswa` | `object` | `id`, `nim`, `nama`, `prodi`, `angkatan` | Representasi data mahasiswa tersimpan |
| `MahasiswaBaru` | `object` | `nim`, `nama`, `prodi`, `angkatan` | Request body `POST /api/mahasiswa` |
| `MahasiswaPatch` | `object` | - | Request body `PATCH /api/mahasiswa/{nim}` |
| `ResponsDaftarMahasiswa` | `object` | `success`, `message`, `data`, `requestId` | Response daftar menggunakan `$ref: #/components/schemas/Mahasiswa` |
| `ResponsMahasiswa` | `object` | `success`, `message`, `data`, `requestId` | Response tunggal menggunakan `$ref: #/components/schemas/Mahasiswa` |
| `ResponsError` | `object` | `success`, `code`, `message`, `requestId` | Response kegagalan seragam (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`) |

---

## 2. Daftar Path yang Dikontrakkan

| Method | Path | Parameter | Request Body | Status Sukses | Status Kegagalan |
|:---|:---|:---|:---|:---:|:---|
| `GET` | `/health` | - | - | `200` | `500` |
| `GET` | `/api/mahasiswa` | Query `prodi`, `angkatan` | - | `200` | `400` |
| `GET` | `/api/mahasiswa/{nim}` | Path `nim` (`required`) | - | `200` | `400`, `404` |
| `POST` | `/api/mahasiswa` | - | `MahasiswaBaru` | `201` | `400`, `409` |
| `PATCH` | `/api/mahasiswa/{nim}` | Path `nim` (`required`) | `MahasiswaPatch` | `200` | `400`, `404` |
| `DELETE` | `/api/mahasiswa/{nim}` | Path `nim` (`required`) | - | `204` | `400`, `404` |

---

## 3. Catatan Tinjauan Silang Kontrak

- Seluruh query (`angkatan`) tetap ditulis bertipe `string` dengan pola `^\d{4}$` di OpenAPI karena nilai query HTTP selalu berupa string sebelum dikonversi server.
- Header `X-Request-Id` dicantumkan pada seluruh response agar sesuai dengan body `requestId`.
- Penentuan status error oleh client wajib mengacu pada `code` (enum stabil), bukan teks `message`.

