import type { NextFunction, Request, Response } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { verifikasiTokenJwt } from "../service/auth.service.ts";

export type RequestTerautentikasi = Request & { klaim?: { sub: number; role: string } };

export const autentikasiWajib = (req: RequestTerautentikasi, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Token tidak ditemukan"));
    return;
  }
  const klaim = verifikasiTokenJwt(header.slice("Bearer ".length).trim());
  if (!klaim) {
    next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
    return;
  }
  req.klaim = klaim;
  next();
};

export const periksaRole =
  (...roles: string[]) =>
  (req: RequestTerautentikasi, _res: Response, next: NextFunction) => {
    if (!req.klaim?.role || !roles.includes(req.klaim.role)) {
      next(forbiddenError("Anda tidak memiliki izin mengakses resource ini"));
      return;
    }
    next();
  };

