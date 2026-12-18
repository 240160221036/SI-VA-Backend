# UTS Mini Project Backend — Sistem Informasi Akademik (API Mahasiswa)

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Pertemuan** | 8 — UTS Mini Project Backend |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, TypeScript |

---

## 1. Deskripsi Mini Project

Mini Project UTS ini mengimplementasikan **REST API Manajemen Data Mahasiswa** sebagai lanjutan berkesinambungan dari praktikum Pertemuan 1–7. Seluruh operasi data persisten disimpan ke dalam database SQLite menggunakan Prisma ORM 7 dan disusun memakai arsitektur berlapis (*routes*, *controller*, *service*, *config*).

---

## 2. Arsitektur Aplikasi

```text
240160221036-Raihan/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/client.ts
│   ├── controller/mahasiswa.controller.ts
│   ├── routes/mahasiswa.routes.ts
│   └── service/mahasiswa.service.ts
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
npx prisma migrate dev --name init
npm start
```

Untuk menjalankan typecheck dan test integrasi:

```bash
npm run typecheck
npm test
```

---

## 4. Kontrak Endpoint & Contoh `curl`

| Method | Endpoint | Fungsi | Status Sukses | Status Error |
|:---|:---|:---|:---:|:---:|
| `GET` | `/` | Informasi metadata API | `200` | - |
| `GET` | `/health` | Cek koneksi database SQLite | `200` | `500` |
| `GET` | `/mahasiswa` | Daftar seluruh mahasiswa (`?prodi`, `?angkatan`) | `200` | `400`, `500` |
| `GET` | `/mahasiswa/:nim` | Detail satu mahasiswa berdasarkan NIM | `200` | `400`, `404` |
| `POST` | `/mahasiswa` | Tambah mahasiswa baru | `201` | `400`, `409` |
| `PATCH` | `/mahasiswa/:nim` | Perbarui sebagian data mahasiswa | `200` | `400`, `404` |
| `DELETE` | `/mahasiswa/:nim` | Hapus data mahasiswa | `204` | `400`, `404` |

### Contoh Request & Response

```bash
curl -i -X POST http://localhost:3008/mahasiswa \
  -H "Content-Type: application/json" \
  -d '{"nim":"240160221036","nama":"Raihan Anugrah Pratama","prodi":"Sistem Informasi","angkatan":2024}'
```

Response `201 Created`:
```json
{
  "success": true,
  "message": "Mahasiswa berhasil ditambahkan",
  "data": {
    "id": 1,
    "nim": "240160221036",
    "nama": "Raihan Anugrah Pratama",
    "prodi": "Sistem Informasi",
    "angkatan": 2024
  }
}
```

Response `400 Bad Request` (Input Tidak Valid):
```json
{
  "success": false,
  "message": "Data mahasiswa tidak valid",
  "details": [
    "Field nim wajib diisi dan berupa string",
    "Field angkatan wajib berupa bilangan bulat"
  ]
}
```

