import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { ambilKonfigurasi } from "../config/env.ts";

export const securityHeaders: RequestHandler = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    const daftarIzin = ambilKonfigurasi().corsOrigin;
    if (!origin) {
      callback(null, true);
      return;
    }
    callback(null, daftarIzin.includes(origin));
  },
});

export const pembatasiRequest = rateLimit({
  windowMs: 15_000,
  limit: (req) => {
    try {
      void req;
      return ambilKonfigurasi().rateLimitMax;
    } catch {
      return 100;
    }
  },
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "VALIDATION_ERROR",
    message: "Terlalu banyak permintaan, coba lagi nanti",
  },
});

