import type { NextFunction, Request, Response } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";
import { verifikasiToken } from "../service/token.service.ts";

export type RequestTerautentikasi = Request & {
  klaim?: { sub: number; role: string };
};

export const autentikasiWajib = (
  request: RequestTerautentikasi,
  _response: Response,
  next: NextFunction,
) => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    next(unauthorizedError("Token tidak ditemukan"));
    return;
  }
  const klaim = verifikasiToken(header.slice("Bearer ".length).trim());
  if (!klaim) {
    next(unauthorizedError("Token tidak valid atau kedaluwarsa"));
    return;
  }
  request.klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: string[]) =>
  (request: RequestTerautentikasi, _response: Response, next: NextFunction) => {
    const role = request.klaim?.role;
    if (!role || !roleDiizinkan.includes(role)) {
      next(forbiddenError("Anda tidak memiliki izin mengakses endpoint ini"));
      return;
    }
    next();
  };

