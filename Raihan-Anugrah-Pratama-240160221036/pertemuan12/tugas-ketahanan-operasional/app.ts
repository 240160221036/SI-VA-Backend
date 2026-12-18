import express from "express";
import { prisma } from "./src/config/client.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import {
  beriRequestId,
  catatAkses,
  type RequestBerId,
} from "./src/middleware/request-context.middleware.ts";
import {
  corsTerbatas,
  pembatasiRequest,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";

export { prisma };

const app = express();
app.disable("x-powered-by");

app.use(securityHeaders);
app.use(beriRequestId);
app.use(catatAkses);
app.use(corsTerbatas);
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.get("/health", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({
    success: true,
    message: "API sehat",
    data: { status: "up" },
    requestId: (req as RequestBerId).requestId ?? "-",
  });
});

app.use("/auth", authRoutes);
app.use("/api/mahasiswa", mahasiswaRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };

