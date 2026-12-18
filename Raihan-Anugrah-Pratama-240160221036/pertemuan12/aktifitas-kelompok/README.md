# Aktivitas Kelompok — Pertemuan 12
## Peta Kegagalan, Error Handling Terpusat, dan Logging Terstruktur

| Informasi | Detail |
|:---|:---|
| **Mata Kuliah** | Pemrograman Web Framework Backend |
| **Kelompok** | Kelompok 8 |
| **Kelas** | SI-VA |
| **Pertemuan** | 12 — Error Handling, Logging, dan Konfigurasi |
| **Domain Kelompok** | Sistem Informasi Akademik — Manajemen Data Mahasiswa |

---

### Anggota Kelompok 8
1. Raihan Anugrah Pratama
2. Sarah Azkiya
3. Yosep Adipura Herdi

---

## Peta Kegagalan Endpoint Sistem Informasi Akademik

| Endpoint | Kondisi Kegagalan | Sumber | Status HTTP | Kode Error | Tingkat Log & Isi Konteks Log |
|:---|:---|:---:|:---:|:---|:---|
| `POST /auth/register` | Field wajib kosong / format email salah | Client | `400` | `VALIDATION_ERROR` | `warn`: `{ requestId, statusCode: 400, code: "VALIDATION_ERROR" }` (tanpa `password`) |
| `POST /auth/register` | Email atau NIM sudah ada (`P2002`) | Client | `409` | `CONFLICT` | `warn`: `{ requestId, statusCode: 409, code: "CONFLICT" }` |
| `POST /auth/login` | Kredensial salah | Client | `401` | `UNAUTHORIZED` | `warn`: `{ requestId, statusCode: 401, code: "UNAUTHORIZED" }` |
| `GET /api/mahasiswa` | Token tidak ada / tidak valid | Client | `401` | `UNAUTHORIZED` | `warn`: `{ requestId, statusCode: 401, code: "UNAUTHORIZED" }` |
| `POST /api/mahasiswa` | Role `mahasiswa` mengakses endpoint write | Client | `403` | `FORBIDDEN` | `warn`: `{ requestId, statusCode: 403, code: "FORBIDDEN" }` |
| `POST /api/mahasiswa` | Body JSON rusak (`entity.parse.failed`) | Client | `400` | `VALIDATION_ERROR` | `warn`: `{ requestId, statusCode: 400, code: "VALIDATION_ERROR" }` |
| `POST /api/mahasiswa` | Payload melebihi batas ukuran (`100kb`) | Client | `413` | `VALIDATION_ERROR` | `warn`: `{ requestId, statusCode: 413, code: "VALIDATION_ERROR" }` |
| `GET /api/mahasiswa/:nim` | NIM tidak ditemukan (`notFoundError` / `P2025`) | Client | `404` | `NOT_FOUND` | `warn`: `{ requestId, statusCode: 404, code: "NOT_FOUND" }` |
| `GET /tidak-ada` | Route tidak terdaftar | Client | `404` | `NOT_FOUND` | `warn`: `{ requestId, statusCode: 404, code: "NOT_FOUND" }` |
| Semua endpoint | Database tidak dapat diakses / error tak terduga | Server | `500` | `INTERNAL` | `error`: `{ requestId, statusCode: 500, code: "INTERNAL", stack }` *(stack hanya di log server, tidak ke client)* |

