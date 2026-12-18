import "dotenv/config";
import { app } from "./app.ts";
import { getPrisma } from "./src/config/client.ts";
import { ambilKonfigurasi, samarkanDatabaseUrl } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const BATAS_TUTUP_MS = 10_000;
const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  logger.info("server berjalan", {
    aplikasi: konfigurasi.namaAplikasi,
    versi: konfigurasi.versi,
    port: konfigurasi.port,
    lingkungan: konfigurasi.lingkungan,
    databaseUrl: samarkanDatabaseUrl(konfigurasi.databaseUrl),
  });
});

const tutupServer = (sinyal: NodeJS.Signals): void => {
  logger.info("sinyal penghentian diterima", { sinyal });

  const paksa = setTimeout(() => {
    logger.error("batas waktu penghentian terlewati, keluar paksa", { sinyal });
    process.exit(1);
  }, BATAS_TUTUP_MS);
  paksa.unref();

  server.close((galat) => {
    void getPrisma()
      .$disconnect()
      .finally(() => {
        clearTimeout(paksa);
        if (galat !== undefined && galat !== null) {
          logger.error("gagal menutup server dengan bersih", { pesan: galat.message });
          process.exit(1);
        }
        logger.info("server berhenti dengan bersih", { sinyal });
        process.exit(0);
      });
  });
};

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);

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
  void getPrisma()
    .$disconnect()
    .finally(() => process.exit(1));
});
