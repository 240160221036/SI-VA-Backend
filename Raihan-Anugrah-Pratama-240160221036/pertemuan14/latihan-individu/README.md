# Latihan Individu — Pertemuan 14
## Pembaruan Skema OpenAPI dan Analisis Drift Dokumen vs Validasi

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-14.ts`, `test-latihan-14.ts` |

---

## 1. Mengapa Mengubah `maxLength` Hanya di Dokumen Tanpa Validasi Kode Berbahaya

Jika `maxLength` `nama` diubah pada dokumen OpenAPI dari `100` menjadi `50`, sementara contoh (*example*) yang dipakai test hanya sepanjang 22 karakter (`"Raihan Anugrah Pratama"`):
1. **Test contoh skema tetap lulus**, sehingga tidak memberi peringatan saat CI/test dijalankan.
2. **Terjadi *contract drift* (ketidaksesuaian kontrak vs implementasi):** Client yang memercayai dokumen akan membatasi input maksimal 50 karakter (atau menolak data > 50 karakter dari backend), padahal server sebenarnya menerima hingga 100 karakter (atau sebaliknya, bila server lebih ketat daripada dokumen).
3. **Solusi:** Perubahan aturan wajib diperbarui serentak pada tiga tempat: kode validasi, dokumen OpenAPI, dan kasus uji batas (*boundary test*).

---

## 2. Cara Menjalankan Test

```bash
node --experimental-strip-types --test test-latihan-14.ts
```

