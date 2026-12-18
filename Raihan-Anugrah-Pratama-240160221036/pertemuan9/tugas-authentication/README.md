# Tugas Pertemuan 9 — Authentication (Register, Login, dan Password Hashing)

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Domain** | Sistem Informasi Akademik — API Mahasiswa & Pengguna |
| **Stack** | Node.js 24, Express.js 5, Prisma ORM 7, SQLite, `node:crypto` (`scrypt`) |

---

## 1. Deskripsi Implementasi

Mengembangkan Mini Project UTS (Pertemuan 8) dengan menambahkan sistem **Authentication** (`POST /auth/register` dan `POST /auth/login`):
- Password di-hash menggunakan `scrypt` (`node:crypto`) dengan 16 byte salt acak (`scrypt$<salt>$<derivedKey>`).
- Verifikasi login menggunakan `timingSafeEqual` untuk mencegah *timing attack*.
- Email dan NIM bersifat unik (`409 Conflict` bila duplikat).
- Kegagalan login (email tidak ada / password salah) mengembalikan `401 Unauthorized` dengan pesan umum `"Email atau password salah"`.
- `passwordHash` tidak pernah dikembalikan pada response API.

---

## 2. Cara Instalasi & Menjalankan

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init_auth
npm run typecheck
npm test
npm start
```

---

## 3. Contoh Pengujian `curl` & Hasil

```bash
# Register valid (201)
curl -i -X POST http://localhost:3009/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nim":"240160221036","nama":"Raihan Anugrah Pratama","email":"raihan@akademik.test","password":"PasswordKuat123"}'

# Login valid (200)
curl -i -X POST http://localhost:3009/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"raihan@akademik.test","password":"PasswordKuat123"}'

# Login password salah (401)
curl -i -X POST http://localhost:3009/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"raihan@akademik.test","password":"SalahPassword"}'
```

