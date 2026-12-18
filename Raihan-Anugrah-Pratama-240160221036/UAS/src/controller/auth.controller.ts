import type { RequestHandler } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { unauthorizedError } from "../errors/app-error.ts";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import * as authService from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";
import { validasiLogin, validasiRegister } from "../validation/auth.validation.ts";

export const handlerRegister: RequestHandler = async (req, res) => {
  const data = validasiRegister(req.body);
  const akun = await authService.buatAkun(data);
  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: akun,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerLogin: RequestHandler = async (req, res) => {
  const { email, password } = validasiLogin(req.body);
  const profil = await authService.autentikasi(email, password);
  if (!profil) throw unauthorizedError("Email atau password salah");

  const token = buatToken({ sub: profil.id, role: profil.role });
  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: {
      token,
      tokenType: "Bearer",
      expiresIn: ambilKonfigurasi().jwtExpiresIn,
      pengguna: profil,
    },
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerMe: RequestHandler = async (req, res) => {
  const authReq = req as RequestTerautentikasi & RequestBerId;
  const userId = authReq.klaim?.sub;
  if (!userId) throw unauthorizedError("Tidak terautentikasi");
  const profil = await authService.ambilProfilById(userId);
  res.status(200).json({
    success: true,
    message: "Profil pengguna berhasil diambil",
    data: profil,
    requestId: authReq.requestId ?? "-",
  });
};

