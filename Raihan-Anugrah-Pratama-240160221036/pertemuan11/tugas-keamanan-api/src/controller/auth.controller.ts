import type { Request, Response } from "express";
import * as authService from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^[A-Za-z0-9]{4,20}$/;

export const handlerRegister = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nim, nama, email, password, role } = body;
  const errors: string[] = [];

  if (role !== undefined) errors.push("Field role tidak boleh dipilih lewat endpoint publik");
  if (typeof nim !== "string" || !NIM_REGEX.test(nim.trim())) errors.push("nim wajib 4–20 karakter alfanumerik");
  if (typeof nama !== "string" || nama.trim().length < 3 || nama.trim().length > 100) {
    errors.push("nama wajib 3–100 karakter");
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim()) || email.trim().length > 120) {
    errors.push("email wajib berformat valid");
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    errors.push("password wajib 8–128 karakter");
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Data registrasi tidak valid", details: errors });
  }

  const nimClean = (nim as string).trim();
  const emailClean = (email as string).trim().toLowerCase();
  if (await authService.cariPenggunaByEmailAtauNim(emailClean, nimClean)) {
    return res.status(409).json({ success: false, message: "Email atau NIM sudah terdaftar" });
  }

  const akun = await authService.buatAkun({
    nim: nimClean,
    nama: (nama as string).trim(),
    email: emailClean,
    password: password as string,
  });
  return res.status(201).json({ success: true, message: "Registrasi berhasil", data: akun });
};

export const handlerLogin = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { email, password } = body;
  const errors: string[] = [];
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) errors.push("email wajib valid");
  if (typeof password !== "string" || password.length === 0) errors.push("password wajib diisi");
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Data login tidak valid", details: errors });
  }

  const profil = await authService.autentikasi((email as string).trim().toLowerCase(), password as string);
  if (!profil) {
    return res.status(401).json({ success: false, message: "Email atau password salah" });
  }
  const token = buatToken({ sub: profil.id, role: profil.role });
  return res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { token, tokenType: "Bearer", pengguna: profil },
  });
};

