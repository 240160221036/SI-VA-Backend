# Latihan Individu — Pertemuan 12
## `AppError` (`NOT_FOUND` & `FORBIDDEN`), Logging Terstruktur, Redaksi, dan Konfigurasi

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-12.ts`, `test-latihan-12.ts` |

---

## 1. Perbandingan `LOG_LEVEL=warn` vs `LOG_LEVEL=debug`

- Pada `LOG_LEVEL=debug`, keempat tingkat log (`debug`, `info`, `warn`, `error`) ditulis ke aliran keluaran.
- Pada `LOG_LEVEL=warn`, log bertingkat `debug` dan `info` **tidak ditulis** (*filtered out*), hanya `warn` dan `error` yang muncul. Ini berguna di lingkungan production agar volume log operasional tetap ringkas dan terfokus pada penolakan/kegagalan.

---

## 2. Mengapa `uncaughtException` Menghentikan Proses, Sedangkan `unhandledRejection` Tidak Selalu

- **`uncaughtException`** terjadi ketika error sinkron tidak tertangkap hingga ke event loop utama Node.js. Setelah kejadian ini, status internal runtime, struktur data memori, dan descriptor file/koneksi berada dalam **keadaan tidak pasti (*undefined/corrupted state*)**, sehingga proses **harus mencatat error, menutup koneksi dengan bersih, lalu berhenti (`process.exit(1)`)** agar orchestrator dapat menyalakan ulang instance yang bersih.
- **`unhandledRejection`** berasal dari sebuah Promise yang ditolak tanpa `.catch()`. Meskipun harus dicatat ke log sebagai indikasi bug atau koneksi gagal, sering kali rejection tersebut terisolasi pada satu operasi asynchronous tertentu dan tidak selalu merusak konsistensi seluruh state memori proses utama.

---

## 3. Contoh Error Konfigurasi Saat Startup

```bash
PORT=abc npm start
# Output:
# Error: Konfigurasi PORT harus bilangan bulat 1–65535, diterima "abc"
```

---

## 4. Cara Menjalankan Test

```bash
node --experimental-strip-types --test test-latihan-12.ts
```

