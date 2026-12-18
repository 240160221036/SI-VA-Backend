# Latihan Individu — Pertemuan 9
## Validasi NIM Unik, Scrypt Password Hashing, dan Uji Login

| Informasi | Detail |
|:---|:---|
| **Nama** | Raihan Anugrah Pratama |
| **NIM** | 240160221036 |
| **Kelas** | SI-VA |
| **File Implementasi** | `latihan-9.ts`, `test-latihan-9.ts` |

---

## 1. Implementasi NIM Sebagai Identitas Unik Kedua

Validasi format `nim` menerapkan aturan 8–15 digit angka (`/^\d{8,15}$/`) dan pemeriksaan keunikan selain `email` (`409 Conflict` bila NIM sudah terdaftar).

---

## 2. Mengapa Hash Tidak Boleh Menjadi Pengganti Password pada Response

1. **Hash adalah data autentikasi sensitif:** Walaupun hash bersifat satu arah (*one-way*), membocorkan hash memberi kesempatan bagi pihak tidak berwenang untuk melakukan *offline brute-force* atau *dictionary attack* tanpa dibatasi oleh rate limiter server.
2. **Salt terbaca bersama hash:** Karena salt tidak bersifat rahasia dan tersimpan bersama string hash (`scrypt$<salt>$<derivedKey>`), kepemilikan string hash sudah cukup bagi penyerang untuk mulai mencoba tebakan password secara lokal.
3. **Prinsip *Least Privilege* pada Response:** Client tidak pernah membutuhkan `passwordHash` untuk menampilkan profil pengguna. Field kredensial wajib disaring keluar sebelum response dikirimkan.

---

## 3. Sequence Diagram Pembuatan Salt & Verifikasi Login

```mermaid
sequenceDiagram
    autonumber
    actor U as Client
    participant C as Auth Controller
    participant S as Auth Service (scrypt)
    participant DB as Database

    Note over U,DB: Alur Registrasi
    U->>C: POST /auth/register (nim, nama, email, password)
    C->>C: Validasi input (typeof & format)
    C->>S: buatAkun(data)
    S->>S: salt = randomBytes(16)
    S->>S: derivedKey = scrypt(password, salt, 64)
    S->>DB: Simpan "scrypt$salt$derivedKey"
    DB-->>S: ProfilPublik (tanpa passwordHash)
    S-->>C: Return ProfilPublik
    C-->>U: 201 Created

    Note over U,DB: Alur Login
    U->>C: POST /auth/login (email, password)
    C->>S: autentikasi(email, password)
    S->>DB: Cari akun by email
    DB-->>S: Record pengguna + passwordHash
    S->>S: Pisahkan salt & expectedKey dari storedHash
    S->>S: actualKey = scrypt(inputPassword, salt, 64)
    S->>S: timingSafeEqual(actualKey, expectedKey)
    alt Cocok
        S-->>C: Return ProfilPublik
        C-->>U: 200 OK
    else Tidak Cocok / Tidak Ada
        S-->>C: Return null
        C-->>U: 401 Unauthorized ("Email atau password salah")
    end
```

---

## 4. Cara Menjalankan Test

```bash
node --experimental-strip-types --test test-latihan-9.ts
```

