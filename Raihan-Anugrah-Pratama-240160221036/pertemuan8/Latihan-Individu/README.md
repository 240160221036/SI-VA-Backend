# Latihan Individu — Pertemuan 8
## Pengujian End-to-End, Kasus Negatif, dan Persistensi Database

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **Project Target** | `../uts/240160221036-Raihan` |

---

## 1. Tujuan Latihan

1. Menguji ulang seluruh endpoint CRUD resource `Mahasiswa` (`GET`, `POST`, `PATCH`, `DELETE`, dan `/health`).
2. Menguji kasus negatif (field wajib kosong, tipe data salah, rentang angkatan tidak valid, duplikasi NIM).
3. Membuktikan secara nyata bahwa data tetap bertahan di database SQLite setelah server dimatikan dan dijalankan ulang (*database persistence test*).
4. Memastikan kebersihan status Git (`node_modules/`, `.env`, `*.db`, `prisma/generated/` tidak ikut dilacak).

---

## 2. Cara Menjalankan Pengujian

Pastikan dependencies di folder UTS sudah terpasang (`npm install`, `prisma generate`, `prisma migrate dev`), lalu jalankan:

```bash
# 1. Jalankan suite test endpoint positif & negatif
cd ../uts/240160221036-Raihan
npm test

# 2. Jalankan uji persistensi lintas restart server
cd ../../Latihan-Individu
node --experimental-strip-types test-persistence.ts
```

---

## 3. Hasil Pengujian Aktual

- **Test Endpoint CRUD & Kasus Negatif (`npm test`):** 10 PASS, 0 FAIL (`200`, `201`, `204`, `400`, `404`, `409`).
- **Test Persistensi Lintas Restart (`test-persistence.ts`):** LULUS — data yang dibuat sebelum server dimatikan tetap berhasil dibaca pada proses server berikutnya dari SQLite.
- **Typecheck (`npm run typecheck`):** Lulus tanpa error.

