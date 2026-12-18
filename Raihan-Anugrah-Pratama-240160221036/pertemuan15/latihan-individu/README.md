# Latihan Individu — Pertemuan 15
## Preflight Check, Validasi `PORT`/`CORS_ORIGIN`, dan Risiko `BATAS_TUTUP_MS`

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-15.ts`, `test-latihan-15.ts` |

---

## 1. Perbandingan Hasil Preflight & Validasi

1. **`NODE_ENV=development` vs `NODE_ENV=production` tanpa `DATABASE_URL`:**
   - Pada `development`, aplikasi menggunakan nilai fallback `file:./prisma/dev.db` sehingga lulus.
   - Pada `production`, preflight gagal dengan exit code `1` dan melaporkan `"DATABASE_URL wajib diisi ketika NODE_ENV=production"`.
2. **Menghapus `dist/` pada `NODE_ENV=production`:**
   - Preflight gagal (`buildSiap: false`) dengan pesan `"dist/server.js belum ada; jalankan npm run build sebelum deploy"`.
3. **Menguji `PORT=70000`:**
   - Ditolak saat startup dengan pesan `"PORT harus bilangan bulat 1 sampai 65535 (diterima \"70000\")"`.

---

## 2. Risiko Mengubah `BATAS_TUTUP_MS` Menjadi `1` ms

Jika `BATAS_TUTUP_MS` diset terlalu singkat (1 ms), saat proses menerima `SIGTERM`, timer paksa (`process.exit(1)`) akan hampir langsung mengeksekusi penghentian paksa sebelum query database atau transaksi HTTP yang sedang berjalan selesai dikirimkan ke client. Akibatnya:
- Client menerima **koneksi terputus mendadak (`ECONNRESET` / `502 Bad Gateway`)**.
- Transaksi tulis yang sedang berlangsung berisiko terpotong.

---

## 3. Cara Menjalankan Test

```bash
node --experimental-strip-types --test test-latihan-15.ts
```

