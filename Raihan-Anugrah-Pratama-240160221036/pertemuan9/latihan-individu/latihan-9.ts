/**
 * Pertemuan 9 — Latihan Individu: Identitas Ganda (Email + NIM), Password Hashing scrypt, & Verifikasi Login
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

export type AkunTersimpan = {
  id: number;
  nim: string;
  nama: string;
  email: string;
  passwordHash: string;
  role: string;
};

export type ProfilPublik = Omit<AkunTersimpan, "passwordHash">;

const hitungDerivedKey = (password: string, salt: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (err, key) => {
      if (err) return reject(err);
      resolve(Buffer.from(key));
    });
  });

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

export const verifikasiPassword = async (
  password: string,
  storedHash: string,
): Promise<boolean> => {
  const [alg, saltHex, keyHex] = storedHash.split("$");
  if (alg !== "scrypt" || !saltHex || !keyHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await hitungDerivedKey(password, salt);
  return (
    actualKey.length === expectedKey.length &&
    timingSafeEqual(actualKey, expectedKey)
  );
};

export const validasiRegisterDenganNim = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nim, nama, email, password } = body;

  if (typeof nim !== "string" || !/^\d{8,15}$/.test(nim.trim())) {
    errors.push("nim wajib berupa 8–15 digit angka");
  }
  if (typeof nama !== "string" || nama.trim().length < 2) {
    errors.push("nama wajib diisi minimal 2 karakter");
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push("email wajib berformat valid");
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.push("password wajib diisi minimal 8 karakter");
  }
  return errors;
};

export class TokoAkunLatihan {
  private akun: AkunTersimpan[] = [];
  private seq = 1;

  async register(input: Record<string, unknown>): Promise<{ status: number; body: Record<string, unknown> }> {
    const errors = validasiRegisterDenganNim(input);
    if (errors.length > 0) {
      return { status: 400, body: { success: false, message: "Input tidak valid", details: errors } };
    }

    const nim = (input.nim as string).trim();
    const nama = (input.nama as string).trim();
    const email = (input.email as string).trim().toLowerCase();
    const password = input.password as string;

    if (this.akun.some((u) => u.email === email)) {
      return { status: 409, body: { success: false, message: "Email sudah terdaftar" } };
    }
    if (this.akun.some((u) => u.nim === nim)) {
      return { status: 409, body: { success: false, message: "NIM sudah terdaftar" } };
    }

    const passwordHash = await hashPassword(password);
    const baru: AkunTersimpan = {
      id: this.seq++,
      nim,
      nama,
      email,
      passwordHash,
      role: "mahasiswa",
    };
    this.akun.push(baru);

    const { passwordHash: _omitted, ...profil } = baru;
    return { status: 201, body: { success: true, message: "Registrasi berhasil", data: profil } };
  }

  async login(input: Record<string, unknown>): Promise<{ status: number; body: Record<string, unknown> }> {
    const { email, password } = input;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return {
        status: 400,
        body: { success: false, message: "Email dan password wajib berupa teks tidak kosong" },
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = this.akun.find((u) => u.email === normalizedEmail);
    if (!user || !(await verifikasiPassword(password, user.passwordHash))) {
      return {
        status: 401,
        body: { success: false, message: "Email atau password salah" },
      };
    }

    const { passwordHash: _omitted, ...profil } = user;
    return { status: 200, body: { success: true, message: "Login berhasil", data: profil } };
  }
}

