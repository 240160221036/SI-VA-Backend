import jwt from "jsonwebtoken";
import { ambilKonfigurasi } from "../config/env.ts";

export type KlaimToken = {
  sub: number;
  role: string;
};

export const buatToken = (klaim: KlaimToken): string => {
  const cfg = ambilKonfigurasi();
  return jwt.sign({ sub: klaim.sub, role: klaim.role }, cfg.jwtSecret, {
    algorithm: "HS256",
    expiresIn: cfg.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const verifikasiToken = (token: string): KlaimToken | null => {
  try {
    const cfg = ambilKonfigurasi();
    const hasil = jwt.verify(token, cfg.jwtSecret, { algorithms: ["HS256"] });
    if (typeof hasil === "string") return null;
    const sub = typeof hasil.sub === "number" ? hasil.sub : undefined;
    const role = typeof hasil.role === "string" ? hasil.role : undefined;
    if (sub === undefined || role === undefined) return null;
    return { sub, role };
  } catch {
    return null;
  }
};

