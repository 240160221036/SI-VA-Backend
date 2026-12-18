import express from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { beriRequestId } from "./src/middleware/request-context.middleware.ts";
import { healthRoutes } from "./src/routes/health.routes.ts";
import { mahasiswaRoutes } from "./src/routes/mahasiswa.routes.ts";

const app = express();
app.disable("x-powered-by");
app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));

app.use(healthRoutes);
app.use("/api/mahasiswa", mahasiswaRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };

