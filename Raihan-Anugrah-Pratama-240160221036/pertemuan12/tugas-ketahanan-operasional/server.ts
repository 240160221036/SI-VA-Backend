import { ambilKonfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";
import { app, prisma } from "./app.ts";

const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    port: konfigurasi.port,
    nodeEnv: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
  });
});

const tutupDenganAman = (sinyal: string) => {
  logger.info("sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, 10_000);
  batasWaktu.unref();

  server.close(() => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(batasWaktu);
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(0);
    });
  });
};

process.on("SIGTERM", () => tutupDenganAman("SIGTERM"));
process.on("SIGINT", () => tutupDenganAman("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error("unhandledRejection terdeteksi", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on("uncaughtException", (error) => {
  logger.error("uncaughtException fatal, menghentikan proses", {
    message: error.message,
    stack: error.stack,
  });
  void prisma.$disconnect().finally(() => process.exit(1));
});

