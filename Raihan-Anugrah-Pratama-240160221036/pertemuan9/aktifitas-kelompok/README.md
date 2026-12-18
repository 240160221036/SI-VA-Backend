# Aktivitas Kelompok — Pertemuan 9
## Perancangan Alur Authentication (Register, Login, dan Password Hashing)

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 9 — Authentication: Register, Login, dan Password Hashing |
| **Domain Kelompok** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## 1. Rancangan Alur Endpoint Authentication

| Tahap / Endpoint | Input Request | Validasi Input | Operasi Database (Prisma) | Response Sukses | Response Gagal |
|:---|:---|:---|:---|:---|:---|
| **Register**<br/>`POST /auth/register` | `{ nim, nama, email, password }` | `nim` string >= 4 char (alfanumerik), `nama` string >= 2 char, `email` format email valid (dinormalisasi lowercase), `password` string min 8 char | Cek duplikat `email`/`nim` (atau tangani `P2002`). Buat `salt` 16 byte acak, hitung hash `scrypt` 64 byte, simpan ke tabel `pengguna` sebagai `scrypt$<salt>$<hash>` | `201 Created`<br/>`{ success: true, message, data: { id, nim, nama, email, role, createdAt } }` *(tanpa `passwordHash`)* | `400 Bad Request` (field kosong / tipe salah / format invalid)<br/>`409 Conflict` (email atau NIM sudah terdaftar) |
| **Login**<br/>`POST /auth/login` | `{ email, password }` | `email` wajib string format valid, `password` wajib string tidak kosong | Cari pengguna berdasarkan `email`. Jika ada, ekstrak `salt` dan `derivedKey` dari `passwordHash`, hitung ulang `scrypt` lalu bandingkan via `timingSafeEqual` | `200 OK`<br/>`{ success: true, message: "Login berhasil", data: { id, nim, nama, email, role, createdAt } }` | `400 Bad Request` (input tidak valid)<br/>`401 Unauthorized` (`"Email atau password salah"` — pesan umum) |

---

## 2. Hasil Tinjauan Risiko Keamanan Rancangan

1. **Kebocoran Password atau `passwordHash`:**
   - Service menggunakan `select` eksplisit (`id`, `nim`, `nama`, `email`, `role`, `createdAt`) pada Prisma dan pembentukan objek `ProfilPublik`, sehingga `passwordHash` tidak pernah dikirim dalam response API maupun log.
2. **Email dan NIM Duplikat (`409 Conflict`):**
   - Model Prisma menetapkan `@unique` pada `email` dan `nim`, serta service/controller menangani kode error Prisma `P2002` menjadi HTTP `409 Conflict`.
3. **Mencegah User Enumeration pada Login:**
   - Kegagalan ketika `email` tidak ditemukan maupun ketika `password` salah mengembalikan HTTP `401 Unauthorized` dengan pesan identik: `"Email atau password salah"`. Penyerang tidak dapat mengetahui apakah email terdaftar di database.
4. **Pemisahan Authentication dan Authorization:**
   - Pertemuan 9 hanya memverifikasi identitas pengguna saat registrasi dan login (*authentication*). Pemberian access token JWT serta pemeriksaan hak akses per endpoint (*authorization*) dipisahkan pada Pertemuan 10.

