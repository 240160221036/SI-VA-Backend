import type { RequestHandler } from "express";
import { unauthorizedError, validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import * as authService from "../service/auth.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const handlerRegister: RequestHandler = async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nim, nama, email, password, role } = body;
  const errors: string[] = [];
  if (role !== undefined) errors.push("Field role tidak diperbolehkan");
  if (typeof nim !== "string" || !/^[A-Za-z0-9]{4,20}$/.test(nim.trim())) errors.push("nim wajib 4–20 karakter");
  if (typeof nama !== "string" || nama.trim().length < 2) errors.push("nama wajib minimal 2 karakter");
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) errors.push("email wajib valid");
  if (typeof password !== "string" || password.length < 8) errors.push("password wajib minimal 8 karakter");
  if (errors.length > 0) throw validationError(errors, "Data registrasi tidak valid");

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
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim()) || typeof password !== "string" || !password) {
    throw validationError(["Email dan password wajib valid"], "Data login tidak valid");
  }
  const hasil = await authService.autentikasi(email.trim().toLowerCase(), password);
  if (!hasil) throw unauthorizedError("Email atau password salah");

  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

