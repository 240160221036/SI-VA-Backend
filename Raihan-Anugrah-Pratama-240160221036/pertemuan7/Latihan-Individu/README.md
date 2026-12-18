# Latihan Individu — Pertemuan 7
## Rework Resource Pengguna dengan Pola Lapis (Service & Controller)

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Backend Web Framework |
| **Mahasiswa** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Pertemuan** | 7 — CRUD REST API |
| **File Implementasi** | `latihan.ts` |

---

## 1. Deskripsi Tugas

Latihan Individu Pertemuan 7 bertujuan merestrukturisasi resource `pengguna` yang sebelumnya berbentuk flat menjadi arsitektur berlapis (*layered architecture*) yang memisahkan operasi database (Service) dan penanganan HTTP (Controller & Router).

Terdapat 4 TODO wajib yang telah diselesaikan secara lengkap:
- **TODO 1 (`ambilDaftarPengguna`)**: Implementasi pengambilan daftar pengguna menggunakan `prisma.pengguna.findMany` dengan dukungan filter query parameter `nim` opsional.
- **TODO 2 (`buatPengguna`)**: Implementasi fungsi pembuatan data pengguna baru ke database SQLite menggunakan `prisma.pengguna.create` dengan validasi pemisahan tanggung jawab.
- **TODO 3 (`POST /pengguna`)**: Pembuatan endpoint create dengan validasi input (NIM, Nama, Email, Role) dan pengembalian kode status `201 Created`.
- **TODO 4 (`DELETE /pengguna/:nim`)**: Pembuatan endpoint delete berdasarkan NIM dengan kode status `204 No Content` bila berhasil dan `404 Not Found` bila pengguna tidak ditemukan.

---

## 2. Struktur Direktori Latihan

```
Latihan-Individu/
├── prisma/
│   └── schema.prisma         # Model Pengguna & Buku SQLite
├── .env.example              # Konfigurasi environment database & port
├── .gitignore                # Pengecualian node_modules, .env, dev.db
├── client.ts                 # Inisialisasi singleton PrismaClient
├── latihan.ts                # Penyelesaian TODO 1 s.d. TODO 4
├── package.json              # Dependency & scripts eksekusi
├── README.md                 # Dokumentasi pengerjaan & pengujian
├── test-latihan-7.ts         # Script pengujian otomatis 7 skenario
└── tsconfig.json             # Konfigurasi TypeScript Node16
```

---

## 3. Rincian Penyelesaian TODO

### TODO 1: Service `ambilDaftarPengguna`
```typescript
export const ambilDaftarPengguna = async (nim?: string) => {
  return prisma.pengguna.findMany({
    where: {
      ...(nim !== undefined && nim.trim() !== "" ? { nim: nim.trim() } : {}),
    },
    orderBy: {
      id: "asc",
    },
  });
};
```
- Menangani filter pencarian spesifik jika query `nim` dikirimkan oleh client.
- Mengembalikan seluruh baris pengguna jika query `nim` tidak disertakan.

### TODO 2: Service `buatPengguna`
```typescript
export const buatPengguna = async (data: {
  nim: string;
  nama: string;
  email: string;
  role?: string;
}) => {
  return prisma.pengguna.create({
    data: {
      nim: data.nim,
      nama: data.nama,
      email: data.email,
      role: data.role ?? "mahasiswa",
    },
  });
};
```
- Menerima payload murni yang telah dibersihkan oleh lapisan Controller.
- Memberikan default role `"mahasiswa"` apabila field role tidak diisi.

### TODO 3: Endpoint `POST /pengguna`
- Menerapkan validasi ketat `typeof` dan pemeriksaan string kosong.
- Memvalidasi format email menggunakan regex standar RFC 5322.
- Mengembalikan `400 Bad Request` beserta array `details` jika validasi gagal.
- Mengembalikan `409 Conflict` jika NIM atau Email telah digunakan sebelumnya.
- Mengembalikan `201 Created` beserta objek pengguna baru jika berhasil.

### TODO 4: Endpoint `DELETE /pengguna/:nim`
- Memeriksa eksistensi pengguna terlebih dahulu melalui `ambilPenggunaByNim`.
- Jika data tidak ditemukan, merespons dengan status `404 Not Found` dan pesan JSON yang informatif.
- Jika ditemukan, menghapus data dari database SQLite dan merespons dengan status `204 No Content` tanpa body response.

---

## 4. Panduan Menjalankan dan Menguji

### 1. Menyiapkan Dependensi & Database
```bash
# Salin konfigurasi environment
cp .env.example .env

# Generate prisma client dan migrate database
npx prisma generate
npx prisma migrate dev --name init_pengguna
```

### 2. Menjalankan Server Latihan
```bash
npm start
# Server berjalan di http://localhost:3009
```

### 3. Menjalankan Pengujian Otomatis
```bash
npm test
# atau:
node --experimental-strip-types test-latihan-7.ts
```

### 4. Contoh Pengujian Manual Menggunakan `curl`

#### a. Buat Pengguna Baru (201 Created)
```bash
curl -i -X POST http://localhost:3009/pengguna \
  -H "Content-Type: application/json" \
  -d '{"nim":"240160221036","nama":"Raihan Anugrah Pratama","email":"raihan.pratama@unsub.ac.id","role":"mahasiswa"}'
```

#### b. Validasi Gagal (400 Bad Request)
```bash
curl -i -X POST http://localhost:3009/pengguna \
  -H "Content-Type: application/json" \
  -d '{"nim":"","nama":"","email":"bukan-email"}'
```

#### c. Ambil Semua Pengguna (200 OK)
```bash
curl -i http://localhost:3009/pengguna
```

#### d. Filter Pengguna Berdasarkan NIM (200 OK)
```bash
curl -i "http://localhost:3009/pengguna?nim=240160221036"
```

#### e. Hapus Pengguna (204 No Content)
```bash
curl -i -X DELETE http://localhost:3009/pengguna/240160221036
```

#### f. Hapus Pengguna yang Tidak Ada (404 Not Found)
```bash
curl -i -X DELETE http://localhost:3009/pengguna/999999999
```

---

## 5. Ringkasan Hasil Pengujian

| No | Skenario Pengujian | Target Endpoint | HTTP Status Diharapkan | Hasil |
|:---|:---|:---|:---:|:---:|
| 1 | Informasi dasar server | `GET /` | 200 OK | **PASS** |
| 2 | Penolakan data input tidak valid (TODO 3) | `POST /pengguna` | 400 Bad Request | **PASS** |
| 3 | Pembuatan pengguna valid (TODO 2 & 3) | `POST /pengguna` | 201 Created | **PASS** |
| 4 | Pengambilan seluruh pengguna (TODO 1) | `GET /pengguna` | 200 OK | **PASS** |
| 5 | Pengambilan pengguna berfilter (TODO 1) | `GET /pengguna?nim=...` | 200 OK | **PASS** |
| 6 | Penghapusan pengguna terdaftar (TODO 4) | `DELETE /pengguna/:nim` | 204 No Content | **PASS** |
| 7 | Penghapusan pengguna tidak terdaftar (TODO 4) | `DELETE /pengguna/:nim` | 404 Not Found | **PASS** |

