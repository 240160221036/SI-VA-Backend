import "dotenv/config";
import { app, prisma } from "./app.ts";

const port = Number(process.env.PORT ?? 3014);
const server = app.listen(port, () => {
  console.log(`API Pertemuan 14 berjalan di http://localhost:${port} (Docs: /docs)`);
});

const shutdown = async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

