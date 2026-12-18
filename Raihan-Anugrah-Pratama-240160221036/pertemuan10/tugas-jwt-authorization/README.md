# Tugas Pertemuan 10 — JWT dan Authorization (RBAC)

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa & Pengguna |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, `jsonwebtoken` |

---

## 1. Deskripsi Implementasi

Melanjutkan authentication Pertemuan 9 dengan menambahkan:
- Penerbitan **Access Token JWT** (`HS256`, masa berlaku singkat `15m`) saat `POST /auth/login`.
- Validasi ketat `JWT_SECRET` minimal 32 byte dari environment variable saat startup (*fail-fast* tanpa secret hardcoded).
- Middleware `autentikasiWajib` (`401` bila token kosong, salah format, tampered, atau expired).
- Middleware `periksaRole(...roleDiizinkan)` (`403` bila role pengguna tidak berhak).
- Pembatasan hak akses endpoint `/protected/*` dan `/mahasiswa/*` untuk role `admin`, `dosen`, `staf`, dan `mahasiswa`.

---

## 2. Cara Instalasi & Menjalankan

```bash
npm install
cp .env.example .env
# Hasilkan secret acak 32 byte dan isi JWT_SECRET pada .env:
node --input-type=module -e 'import { randomBytes } from "node:crypto"; console.log(randomBytes(32).toString("hex"));'
npx prisma generate
npx prisma migrate dev --name init_jwt
npm run typecheck
npm test
npm start
```

---

## 3. Contoh Pengujian `curl`

```bash
# Login untuk mendapatkan access token
curl -i -X POST http://localhost:3010/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"mhs@p10.test","password":"PasswordKuat123"}'

# Akses endpoint terlindungi dengan Bearer token (200)
curl -i http://localhost:3010/protected/me \
  -H "Authorization: Bearer <TOKEN>"

# Akses tanpa token (401 Unauthorized)
curl -i http://localhost:3010/protected/me

# Akses endpoint khusus dosen/admin memakai token mahasiswa (403 Forbidden)
curl -i http://localhost:3010/protected/pengguna \
  -H "Authorization: Bearer <TOKEN_MAHASISWA>"
```

