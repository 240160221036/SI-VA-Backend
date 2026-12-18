import "dotenv/config";
import { app } from "./app.ts";
import { getPrisma } from "./src/config/client.ts";
import { ambilKonfigurasi, samarkanDatabaseUrl } from "./src/config/env.ts";

const BATAS_TUTUP_MS = 10_000;
const konfigurasi = ambilKonfigurasi();

const server = app.listen(konfigurasi.port, () => {
  process.stdout.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: `${konfigurasi.namaAplikasi} berjalan`,
      port: konfigurasi.port,
      lingkungan: konfigurasi.lingkungan,
      databaseUrl: samarkanDatabaseUrl(konfigurasi.databaseUrl),
    })}\n`,
  );
});

const tutupServer = (sinyal: NodeJS.Signals): void => {
  process.stdout.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: "sinyal penghentian diterima",
      sinyal,
    })}\n`,
  );

  const paksa = setTimeout(() => {
    process.stderr.write("batas waktu tutup habis, keluar paksa\n");
    process.exit(1);
  }, BATAS_TUTUP_MS);
  paksa.unref();

  server.close((galat) => {
    void getPrisma()
      .$disconnect()
      .finally(() => {
        clearTimeout(paksa);
        if (galat !== undefined && galat !== null) {
          process.exit(1);
        }
        process.stdout.write(
          `${JSON.stringify({
            waktu: new Date().toISOString(),
            tingkat: "info",
            pesan: "server berhenti dengan bersih",
            sinyal,
          })}\n`,
        );
        process.exit(0);
      });
  });
};

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);

