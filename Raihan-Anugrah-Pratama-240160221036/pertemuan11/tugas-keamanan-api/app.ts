import express, { type NextFunction, type Request, type Response } from "express";
import { prisma } from "./src/config/client.ts";
import {
  beriRequestId,
  corsTerbatas,
  pembatasiAuth,
  pembatasiRequest,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";

export { prisma };

const app = express();
app.disable("x-powered-by");

// Pasang security header & request ID paling awal agar error 404/400/500 tetap terlindungi
app.use(securityHeaders);
app.use(beriRequestId);
app.use(corsTerbatas);
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.get("/health", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ success: true, message: "API sehat", data: { status: "up" } });
  } catch (err) {
    next(err);
  }
});

app.use("/auth", pembatasiAuth, authRoutes);
app.use("/api/mahasiswa", mahasiswaRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use(
  (
    error: Error & { type?: string; status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    console.error("Kesalahan aplikasi:", error.message);
    if (error.type === "entity.too.large" || error.status === 413) {
      return res.status(413).json({ success: false, message: "Ukuran body melebihi batas 100 KB" });
    }
    if (error instanceof SyntaxError || error.type === "entity.parse.failed") {
      return res.status(400).json({ success: false, message: "Body JSON tidak valid" });
    }
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
  },
);

export { app };

