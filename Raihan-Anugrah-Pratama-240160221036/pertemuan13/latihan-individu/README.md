# Latihan Individu — Pertemuan 13
## Unit & Integration Testing dengan `node:test` dan `node:assert/strict`

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-13.ts`, `test-latihan-13.ts` |

---

## 1. Cakupan Latihan

1. **Validasi Panjang Maksimal Nama (`101 karakter -> 400 VALIDATION_ERROR`):** Memastikan batas atas string diuji secara eksplisit.
2. **Pencarian Case-Insensitive:** Filter `nama` dan `prodi` tetap menemukan data meskipun huruf besar/kecil berbeda.
3. **Assertion Berbasis `code`:** Menguji bahwa assertion terhadap `code: "CONFLICT"` tetap stabil dan lulus meskipun teks deskriptif `message` disunting.
4. **Penghapusan & `NOT_FOUND` (`404`):** Menguji penghapusan mahasiswa yang ada dan memastikan penghapusan ulang melempar `AppError` `NOT_FOUND` (`404`).
5. **Determinisme Test:** Menggunakan `beforeEach(() => toko.kosongkan())` agar hasil selalu identik saat dijalankan berulang kali.

---

## 2. Cara Menjalankan Test (Dua Kali Berturut-turut)

```bash
node --experimental-strip-types --test test-latihan-13.ts
node --experimental-strip-types --test test-latihan-13.ts
```

