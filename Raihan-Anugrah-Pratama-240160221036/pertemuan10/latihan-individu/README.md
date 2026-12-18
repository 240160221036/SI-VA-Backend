# Latihan Individu — Pertemuan 10
## Role Ketiga (`staf`), Validasi Klaim `exp`, dan Dampak Umur Access Token

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-10.ts`, `test-latihan-10.ts` |

---

## 1. Implementasi Role Ketiga `staf`

Endpoint khusus `staf` dilindungi dua lapisan pemeriksaan berurutan:
1. **Authentication (`401`):** Memastikan header `Authorization: Bearer <token>` ada, signature HMAC-SHA256 valid, dan klaim `exp` belum terlewati.
2. **Authorization (`403`):** Memastikan `klaim.role === "staf"`. Akun `mahasiswa` atau `dosen` yang valid tetap ditolak dengan `403 Forbidden`.

---

## 2. Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request

JWT bersifat *stateless* — server tidak menyimpan status sesi di memori/database untuk setiap request. Jika server tidak memeriksa klaim `exp`:
- Token yang bocor di jaringan publik, riwayat log, atau perangkat bersama akan **berlaku selamanya**.
- Pengguna yang hak aksesnya telah dicabut atau telah logout tetap dapat memakai token lama tanpa batas waktu.

---

## 3. Perbandingan Dampak Kebocoran Access Token: 15 Menit vs 24 Jam

| Aspek | Access Token 15 Menit | Access Token 24 Jam |
|:---|:---|:---|
| **Jendela Penyalahgunaan (*Attack Window*)** | Maksimal 15 menit sejak diterbitkan | Hingga 1 hari penuh (24 jam) |
| **Dampak Kebocoran** | Penyerang hanya sempat mengakses endpoint sebelum token otomatis kedaluwarsa | Penyerang dapat membaca/mengubah data secara leluasa sepanjang hari |
| **Kapan Sesuai Dipakai** | Standar API modern (dipadukan dengan mekanisme login ulang atau refresh token) | Tidak direkomendasikan untuk access token *stateless* tanpa revocation list |

---

## 4. Cara Menjalankan Test

```bash
node --experimental-strip-types --test test-latihan-10.ts
```

