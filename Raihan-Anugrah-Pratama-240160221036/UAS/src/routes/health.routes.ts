import { Router } from "express";
import { getPrisma } from "../config/client.ts";
import { ambilKonfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const healthRoutes = Router();
const mulaiPada = Date.now();

healthRoutes.get("/health", (request, response) => {
  const konfigurasi = ambilKonfigurasi();
  response.status(200).json({
    success: true,
    data: {
      status: "up",
      versi: konfigurasi.versi,
      lingkungan: konfigurasi.lingkungan,
      uptimeDetik: Math.floor(process.uptime()),
    },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

healthRoutes.get("/ready", async (request, response) => {
  let dbOk = true;
  try {
    await getPrisma().$queryRaw`SELECT 1`;
  } catch {
    dbOk = false;
  }
  const kesiapan = susunKesiapan(ambilKonfigurasi(), mulaiPada, dbOk);
  response.status(kesiapan.status === "siap" ? 200 : 503).json({
    success: kesiapan.status === "siap",
    data: kesiapan,
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

export { healthRoutes };

