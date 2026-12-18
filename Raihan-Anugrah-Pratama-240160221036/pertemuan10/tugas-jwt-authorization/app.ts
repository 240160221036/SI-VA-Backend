import express, { type NextFunction, type Request, type Response } from "express";
import { prisma } from "./src/config/client.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";

export { prisma };

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Sistem Informasi Akademik API — Pertemuan 10 (JWT & Authorization)",
  });
});

app.get("/health", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ success: true, message: "API sehat", data: { status: "up" } });
  } catch (err) {
    next(err);
  }
});

app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);
app.use("/mahasiswa", mahasiswaRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Kesalahan aplikasi:", error.message);
  if (error instanceof SyntaxError) {
    return res.status(400).json({ success: false, message: "Body JSON tidak valid" });
  }
  return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };

