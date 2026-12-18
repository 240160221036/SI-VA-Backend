import express, { type NextFunction, type Request, type Response } from "express";
import { prisma } from "./src/config/client.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";

export { prisma };

const app = express();
app.disable("x-powered-by");

app.use(express.json());

app.use((request: Request, _response: Response, next: NextFunction) => {
  if (process.env.NODE_ENV !== "test") {
    console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  }
  next();
});

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "UTS Mini Project Backend — Sistem Informasi Akademik (Mahasiswa API)",
    data: {
      mahasiswa: "Raihan Anugrah Pratama",
      nim: "240160221036",
      resource: "mahasiswa",
      endpoints: [
        "GET /health",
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
    response.status(200).json({
      success: true,
      message: "API dan database berjalan normal",
      data: { status: "up" },
    });
  } catch (error) {
    next(error);
  }
});

app.use("/mahasiswa", mahasiswaRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
    details: [],
  });
});

app.use(
  (error: Error, _request: Request, response: Response, _next: NextFunction) => {
    console.error("Kesalahan aplikasi:", error.message);
    if (error instanceof SyntaxError) {
      return response.status(400).json({
        success: false,
        message: "Format JSON pada body request tidak valid",
        details: [error.message],
      });
    }
    return response.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      details: [],
    });
  },
);

export { app };

