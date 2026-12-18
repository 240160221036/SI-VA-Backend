# Latihan Individu — Pertemuan 11
## Keamanan API: Rate Limiting Ketat, Validasi Panjang, CORS, dan Anti-SQL Injection

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-11.ts`, `test-latihan-11.ts` |

---

## 1. Implementasi Hardening Latihan
1. **Rate limiter ketat pada endpoint write (`POST`):** Batas maksimum 3 request per window menolak request ke-4 dengan `429 Too Many Requests`.
2. **Validasi panjang minimal `nama`:** Menolak string < 3 karakter dan nilai di luar rentang integer aman (`400 Bad Request`).
3. **CORS Whitelist:** Hanya mengembalikan `Access-Control-Allow-Origin` untuk origin terdaftar (`http://localhost:5173`); origin asing (`https://evil.test`) tidak mendapatkan header tersebut.
4. **Anti-SQL Injection:** Input seperti `' OR '1'='1` diperlakukan sebagai nilai parameter string murni, bukan penggalan syntax SQL.

---

## 2. Mengapa `helmet` Tidak Dapat Mencegah SQL Injection

`helmet` bekerja pada **lapisan HTTP response headers** yang diinstruksikan kepada **browser** (seperti `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, dan penyembunyian `X-Powered-By`). `helmet` **tidak memeriksa body, query parameter, maupun cara server menyusun query database**. Apabila backend masih menggabungkan input pengguna ke teks SQL dengan *template literal*, SQL injection tetap terjadi di database meskipun `helmet` aktif. Mitigasi yang tepat untuk SQL injection adalah **query terparameterisasi** melalui ORM (Prisma) dan validasi input yang ketat.

---

## 3. Skenario yang Tidak Dapat Diselesaikan oleh Filter Input Saja

**Skenario:** *Brute-force / Resource Exhaustion (DoS) & Broken Access Control*.
Penyerang mengirimkan ribuan request `POST /auth/login` atau `GET /mahasiswa` menggunakan payload yang **lolos validasi format** (email valid, panjang password valid, JSON valid), atau pengguna biasa ber-role `mahasiswa` mengirimkan request `DELETE /mahasiswa/240160221036` yang format parameter NIM-nya benar.

**Mitigasi yang tepat:**
- **Rate Limiting (`express-rate-limit`):** Membatasi frekuensi request per IP untuk meredam brute-force dan lonjakan trafik (`429 Too Many Requests`).
- **Authentication & Authorization (JWT + RBAC):** Memastikan hanya identitas dan role yang berhak yang diizinkan menjalankan aksi (`401`/`403`), bukan sekadar memvalidasi bentuk masukan.

---

## 4. Cara Menjalankan Test

```bash
node --experimental-strip-types --test test-latihan-11.ts
```

