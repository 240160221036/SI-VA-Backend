import type { RequestHandler } from "express";
import { unauthorizedError, validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import * as authService from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^[A-Za-z0-9]{4,20}$/;

export const handlerRegister: RequestHandler = async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nim, nama, email, password, role } = body;
  const errors: string[] = [];
  if (role !== undefined) errors.push("Field role tidak boleh dipilih melalui endpoint publik");
  if (typeof nim !== "string" || !NIM_REGEX.test(nim.trim())) errors.push("nim wajib 4–20 karakter");
  if (typeof nama !== "string" || nama.trim().length < 3) errors.push("nama wajib minimal 3 karakter");
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) errors.push("email wajib valid");
  if (typeof password !== "string" || password.length < 8) errors.push("password wajib minimal 8 karakter");
  if (errors.length > 0) throw validationError(errors, "Data registrasi tidak valid");

  // Prisma P2002 ditangkap otomatis oleh errorHandler terpusat -> 409 CONFLICT
  const akun = await authService.buatAkun({
    nim: (nim as string).trim(),
    nama: (nama as string).trim(),
    email: (email as string).trim().toLowerCase(),
    password: password as string,
  });

  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: akun,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerLogin: RequestHandler = async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { email, password } = body;
  const errors: string[] = [];
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) errors.push("email wajib valid");
  if (typeof password !== "string" || password.length === 0) errors.push("password wajib diisi");
  if (errors.length > 0) throw validationError(errors, "Data login tidak valid");

  const profil = await authService.autentikasi((email as string).trim().toLowerCase(), password as string);
  if (!profil) throw unauthorizedError("Email atau password salah");

  const token = buatToken({ sub: profil.id, role: profil.role });
  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { token, tokenType: "Bearer", pengguna: profil },
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

