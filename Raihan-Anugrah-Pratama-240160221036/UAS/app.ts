import express from "express";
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
import { docsRoutes } from "./src/routes/docs.routes.ts";
import { healthRoutes } from "./src/routes/health.routes.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";

const app = express();
app.disable("x-powered-by");

app.use(securityHeaders);
app.use(beriRequestId);
app.use(catatAkses);
app.use(corsTerbatas);
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SIAKAD API Manajemen Data Mahasiswa — Final Project UAS",
    data: {
      mahasiswa: "Raihan Anugrah Pratama",
      nim: "240160221036",
      docs: "/docs",
      openapi: "/openapi.json",
      health: "/health",
      ready: "/ready",
    },
    requestId: (req as RequestBerId).requestId ?? "-",
  });
});

app.use(healthRoutes);
app.use(docsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/mahasiswa", mahasiswaRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };
