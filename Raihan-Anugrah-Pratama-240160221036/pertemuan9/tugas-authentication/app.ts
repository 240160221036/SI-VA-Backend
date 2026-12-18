import express, { type NextFunction, type Request, type Response } from "express";
import { prisma } from "./src/config/client.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";

export { prisma };

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "Sistem Informasi Akademik API — Pertemuan 9 (Authentication)",
    data: {
      endpoints: [
        "POST /auth/register",
        "POST /auth/login",
        "GET /mahasiswa",
        "GET /mahasiswa/:nim",
        "POST /mahasiswa",
        "PATCH /mahasiswa/:nim",
        "DELETE /mahasiswa/:nim",
      ],
    },
  });
});

app.get("/health", async (_request: Request, response: Response, next: NextFunction) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({ success: true, message: "API sehat", data: { status: "up" } });
  } catch (error) {
    next(error);
  }
});

app.use("/auth", authRoutes);
app.use("/mahasiswa", mahasiswaRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((error: Error, _request: Request, response: Response, _next: NextFunction) => {
  console.error("Kesalahan aplikasi:", error.message);
  if (error instanceof SyntaxError) {
    return response.status(400).json({ success: false, message: "Body JSON tidak valid" });
  }
  return response.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };

