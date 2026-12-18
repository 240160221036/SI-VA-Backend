import type { Request, Response } from "express";
import * as authService from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^[A-Za-z0-9]{4,20}$/;

export const handlerRegister = async (request: Request, response: Response) => {
  const body = (request.body ?? {}) as Record<string, unknown>;
  const { nim, nama, email, password, role } = body;
  const errors: string[] = [];

  if (role !== undefined) errors.push("Field role tidak diizinkan melalui registrasi publik");
  if (typeof nim !== "string" || !NIM_REGEX.test(nim.trim())) {
    errors.push("Field nim wajib berupa 4–20 karakter alfanumerik");
  }
  if (typeof nama !== "string" || nama.trim().length < 2) {
    errors.push("Field nama wajib diisi minimal 2 karakter");
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.push("Field email wajib berformat valid");
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.push("Field password wajib diisi minimal 8 karakter");
  }

  if (errors.length > 0) {
    return response.status(400).json({
      success: false,
      message: "Data registrasi tidak valid",
      details: errors,
    });
  }

  const nimClean = (nim as string).trim();
  const emailClean = (email as string).trim().toLowerCase();

  if (await authService.cariPenggunaByEmailAtauNim(emailClean, nimClean)) {
    return response.status(409).json({
      success: false,
      message: "Email atau NIM sudah terdaftar",
    });
  }

  const akun = await authService.buatAkun({
    nim: nimClean,
    nama: (nama as string).trim(),
    email: emailClean,
    password: password as string,
  });

  return response.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: akun,
  });
};

export const handlerLogin = async (request: Request, response: Response) => {
  const body = (request.body ?? {}) as Record<string, unknown>;
  const { email, password } = body;
  const errors: string[] = [];

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.push("Field email wajib berformat valid");
  }
  if (typeof password !== "string" || password.length === 0) {
    errors.push("Field password wajib diisi");
  }
  if (errors.length > 0) {
    return response.status(400).json({
      success: false,
      message: "Data login tidak valid",
      details: errors,
    });
  }

  const profil = await authService.autentikasi(
    (email as string).trim().toLowerCase(),
    password as string,
  );
  if (!profil) {
    return response.status(401).json({
      success: false,
      message: "Email atau password salah",
    });
  }

  const token = buatToken({ sub: profil.id, role: profil.role });
  return response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: {
      token,
      tokenType: "Bearer",
      expiresIn: process.env.JWT_EXPIRES_IN ?? "15m",
      pengguna: profil,
    },
  });
};

