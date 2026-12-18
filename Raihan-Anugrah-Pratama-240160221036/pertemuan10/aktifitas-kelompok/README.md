# Aktivitas Kelompok — Pertemuan 10
## Perancangan JWT dan Role-Based Access Control (RBAC)

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 10 — JWT dan Authorization |
| **Domain Kelompok** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## 1. Struktur Token & Klaim JWT

Access Token menggunakan format JWT (`HS256`) dengan masa berlaku singkat (`15m`) dan memuat klaim minimal tanpa informasi sensitif (tanpa password atau NIK/NIM rahasia):

```json
{
  "sub": 1,
  "role": "mahasiswa",
  "iat": 1794816000,
  "exp": 1794816900
}
```

---

## 2. Matriks Endpoint Terlindungi & Authorization (RBAC)

| Method | Endpoint | Middleware Auth | Role Diizinkan | Gagal Tanpa/Rusak Token | Gagal Role Tidak Sesuai |
|:---|:---|:---|:---|:---:|:---:|
| `POST` | `/auth/register` | Tidak ada (Publik) | Semua (role dipaksa `mahasiswa`) | - | - |
| `POST` | `/auth/login` | Tidak ada (Publik) | Semua | - | - |
| `GET` | `/protected/me` | `autentikasiWajib` | `admin`, `dosen`, `staf`, `mahasiswa` | `401 Unauthorized` | - |
| `GET` | `/protected/staf` | `autentikasiWajib`, `periksaRole` | `staf`, `admin` | `401 Unauthorized` | `403 Forbidden` |
| `GET` | `/protected/pengguna` | `autentikasiWajib`, `periksaRole` | `dosen`, `admin` | `401 Unauthorized` | `403 Forbidden` |
| `GET` | `/mahasiswa` | `autentikasiWajib`, `periksaRole` | `admin`, `dosen`, `staf`, `mahasiswa` | `401 Unauthorized` | `403 Forbidden` |
| `GET` | `/mahasiswa/:nim` | `autentikasiWajib`, `periksaRole` | `admin`, `dosen`, `staf`, `mahasiswa` | `401 Unauthorized` | `403 Forbidden` |
| `POST` | `/mahasiswa` | `autentikasiWajib`, `periksaRole` | `admin`, `staf`, `dosen` | `401 Unauthorized` | `403 Forbidden` |
| `PATCH` | `/mahasiswa/:nim` | `autentikasiWajib`, `periksaRole` | `admin`, `staf`, `dosen` | `401 Unauthorized` | `403 Forbidden` |
| `DELETE` | `/mahasiswa/:nim` | `autentikasiWajib`, `periksaRole` | `admin`, `staf` | `401 Unauthorized` | `403 Forbidden` |

---

## 3. Tinjauan Perbedaan `401 Unauthorized` vs `403 Forbidden`

1. **`401 Unauthorized` (Gagal Authentication):** Client belum login, tidak mengirimkan header `Authorization: Bearer <token>`, format token salah, signature diubah (*tampered*), atau token sudah kedaluwarsa (`exp` lewat).
2. **`403 Forbidden` (Gagal Authorization):** Token valid dan identitas client terverifikasi, namun `role` pada klaim JWT tidak termasuk daftar role yang diizinkan pada endpoint tujuan (misalnya akun ber-role `mahasiswa` mencoba memanggil `POST /mahasiswa` atau `GET /protected/staf`).

