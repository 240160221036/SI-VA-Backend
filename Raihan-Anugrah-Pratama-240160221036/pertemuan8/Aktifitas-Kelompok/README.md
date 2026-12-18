# Aktivitas Kelompok — Pertemuan 8
## Finalisasi UTS Mini Project Backend, Persiapan Demo, dan Simulasi Tanya Jawab

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 8 — UTS: Mini Project Backend |
| **Domain Kelompok** | Sistem Informasi Akademik — REST API Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## 1. Daftar Periksa Kelayakan (Definition of Done)

Sebelum melaksanakan demonstrasi UTS Mini Project, Kelompok 8 memverifikasi seluruh butir kelayakan teknis:

| No | Kriteria | Cara Verifikasi | Status |
|---:|:---|:---|:---:|
| 1 | Server berjalan tanpa error | `npm start` menampilkan pesan API berjalan pada port `3008` | Terpenuhi |
| 2 | Database ter-migrate | `npx prisma migrate dev` berhasil membentuk tabel `mahasiswa` pada SQLite | Terpenuhi |
| 3 | CRUD lengkap | `GET`, `POST`, `PATCH`, `DELETE` merespons dengan status `200`, `201`, `204`, `400`, `404`, `409` | Terpenuhi |
| 4 | Data persisten | Data mahasiswa yang ditambahkan tetap tersimpan setelah server di-restart | Terpenuhi |
| 5 | Pola berlapis | Struktur terpisah rapi pada `src/routes/`, `src/controller/`, dan `src/service/` | Terpenuhi |
| 6 | Validasi input berfungsi | Payload kosong, tipe bukan string/integer, dan rentang angkatan di luar batas ditolak dengan `400` | Terpenuhi |
| 7 | README lengkap | Memuat arsitektur, cara instalasi, migrasi, dan contoh request `curl` | Terpenuhi |
| 8 | Kebersihan Git | `node_modules/`, `.env`, `prisma/dev.db`, dan `prisma/generated/` masuk `.gitignore` | Terpenuhi |

---

## 2. Skenario Demo Endpoint

1. **Verifikasi Kesehatan Server:** `GET /health` -> `200 OK`
2. **Tambah Mahasiswa Valid:** `POST /mahasiswa` -> `201 Created`
3. **Uji Validasi Negatif:** `POST /mahasiswa` dengan body kosong/tipe salah -> `400 Bad Request`
4. **Uji Duplikat NIM:** `POST /mahasiswa` dengan NIM yang sudah ada -> `409 Conflict`
5. **Ambil Daftar & Filter:** `GET /mahasiswa?prodi=Sistem%20Informasi` -> `200 OK`
6. **Ambil Detail per NIM:** `GET /mahasiswa/240160221036` -> `200 OK`
7. **Ubah Sebagian Data:** `PATCH /mahasiswa/240160221036` -> `200 OK`
8. **Hapus Data & Verifikasi 404:** `DELETE /mahasiswa/240160221036` (`204 No Content`), lalu `GET /mahasiswa/240160221036` (`404 Not Found`)

---

## 3. Pembagian Peran Presentasi & Simulasi Tanya Jawab

| Peran | Anggota | Fokus Paparan |
|:---|:---|:---|
| Arsitektur & Database | Raihan Anugrah Pratama | Skema Prisma SQLite, pemisahan layer `routes`–`controller`–`service`, graceful shutdown |
| Demo API & Pengujian | Sarah Azkiya | Eksekusi skenario CRUD, filter query, dan bukti persistensi lintas restart |
| Validasi & Error Handling | Yosep Adipura Herdi | Gerbang `typeof`, akumulasi pesan validasi, penanganan status `400`/`404`/`409`/`500` |

### Ringkasan Simulasi Tanya Jawab
1. **Mengapa data tidak disimpan di array memori?**
   Array di memori akan hilang setiap kali proses Node.js dihentikan. Dengan SQLite + Prisma ORM, data ditulis ke berkas database persisten.
2. **Mengapa `express.json()` harus diletakkan sebelum router?**
   Tanpa middleware parser JSON sebelum route, `request.body` akan bernilai `undefined` saat handler `POST`/`PATCH` dijalankan.
3. **Mengapa validasi tipe `typeof` diletakkan sebelum konversi angka?**
   Untuk mencegah nilai non-numerik berubah menjadi `NaN` secara diam-diam dan memberi pesan error spesifik kepada client.

