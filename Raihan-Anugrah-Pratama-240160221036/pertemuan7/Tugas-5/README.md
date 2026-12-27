# Tugas 5 — CRUD REST API Mahasiswa dengan Pola Service/Controller (Pertemuan 7)

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Studi Kasus** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |
| **Teknologi** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, TypeScript |

---

## 1. Deskripsi Project

Tugas 5 merupakan pengembangan dari Tugas 4 (Pertemuan 6) dengan merestrukturisasi endpoint REST API resource **Mahasiswa** menggunakan **Layered Architecture (Pola Service/Controller)**:
- `src/routes/mahasiswa.routes.ts` — pengelompokan endpoint menggunakan `express.Router()`.
- `src/controller/mahasiswa.controller.ts` — validasi input dengan gerbang `typeof`, pengumpulan seluruh pesan error validasi sekaligus, penentuan HTTP status code (`200`, `201`, `204`, `400`, `404`, `409`), dan pembentukan format response JSON seragam.
- `src/service/mahasiswa.service.ts` — pusat seluruh operasi database Prisma ORM (`create`, `findMany`, `findUnique`, `update`, `delete`).
- `src/config/client.ts` — singleton instance `PrismaClient` dengan adapter `better-sqlite3`.
- `app.ts` & `server.ts` — registrasi middleware `express.json()`, logger, endpoint `/health`, router `/mahasiswa`, middleware `404`, serta centralized `500` error handler.

---

## 2. Struktur Direktori

```text
Tugas-5/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── client.ts
│   ├── controller/
│   │   └── mahasiswa.controller.ts
│   ├── routes/
│   │   └── mahasiswa.routes.ts
│   └── service/
│       └── mahasiswa.service.ts
├── .env.example
├── .gitignore
├── app.ts
├── package.json
├── prisma.config.ts
├── README.md
├── server.ts
├── test.ts
└── tsconfig.json
```

---

## 3. Cara Instalasi & Menjalankan

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init_mahasiswa
npm start
```

Untuk menjalankan suite pengujian terintegrasi:

```bash
npm test
```

---

## 4. Daftar Endpoint & Contoh `curl`

| Method | Endpoint | Fungsi | Status Sukses | Status Gagal |
|:---|:---|:---|:---:|:---:|
| `GET` | `/health` | Cek koneksi API dan database | `200 OK` | `500` |
| `GET` | `/mahasiswa` | Ambil daftar mahasiswa (filter `prodi`, `angkatan`) | `200 OK` | `400`, `500` |
| `GET` | `/mahasiswa/:nim` | Detail mahasiswa berdasarkan NIM | `200 OK` | `400`, `404` |
| `POST` | `/mahasiswa` | Tambah mahasiswa baru | `201 Created` | `400`, `409` |
| `PATCH` | `/mahasiswa/:nim` | Update sebagian field mahasiswa | `200 OK` | `400`, `404` |
| `DELETE` | `/mahasiswa/:nim` | Hapus mahasiswa (tanpa response body) | `204 No Content` | `400`, `404` |

### Contoh `curl`
```bash
# Tambah mahasiswa baru (201)
curl -i -X POST http://localhost:3008/mahasiswa \
  -H "Content-Type: application/json" \
  -d '{"nim":"240160221036","nama":"Raihan Anugrah Pratama","prodi":"Sistem Informasi","angkatan":2024}'

# Ambil semua mahasiswa (200)
curl -i http://localhost:3008/mahasiswa

# Filter prodi & angkatan (200)
curl -i "http://localhost:3008/mahasiswa?prodi=Sistem%20Informasi&angkatan=2024"

# Update prodi (200)
curl -i -X PATCH http://localhost:3008/mahasiswa/240160221036 \
  -H "Content-Type: application/json" \
  -d '{"prodi":"Sistem Informasi (SI-VA)"}'

# Hapus mahasiswa (204)
curl -i -X DELETE http://localhost:3008/mahasiswa/240160221036
```

---

## 5. Hasil Pengujian Aktual (`npm test`)

Total pengujian terintegrasi: **12 PASS, 0 FAIL** (`node --experimental-strip-types test.ts`):

| No | Skenario Uji | Status Aktual | Hasil |
|---:|:---|:---:|:---:|
| 1 | `GET /mahasiswa` | `200 OK` | **PASS** |
| 2 | `POST /mahasiswa` data valid | `201 Created` | **PASS** |
| 3 | `GET /mahasiswa/240160221036` | `200 OK` | **PASS** |
| 4 | `POST /mahasiswa` field wajib kosong | `400 Bad Request` (`details` >= 3 pesan) | **PASS** |
| 5 | `POST /mahasiswa` tipe data salah (`nim: 12345`, `angkatan: "2024"`) | `400 Bad Request` | **PASS** |
| 6 | `POST /mahasiswa` NIM duplikat | `409 Conflict` | **PASS** |
| 7 | `PATCH /mahasiswa/240160221036` data valid | `200 OK` | **PASS** |
| 8 | `PATCH /mahasiswa/240160221036` `angkatan` di luar rentang | `400 Bad Request` | **PASS** |
| 9 | `PATCH /mahasiswa/999999999999` tidak ada | `404 Not Found` | **PASS** |
| 10 | `DELETE /mahasiswa/240160221036` tersedia | `204 No Content` | **PASS** |
| 11 | `DELETE /mahasiswa/240160221036` tidak ada | `404 Not Found` | **PASS** |
| 12 | `GET /endpoint-asing` | `404 Not Found` | **PASS** |

