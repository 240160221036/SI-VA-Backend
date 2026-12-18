/**
 * Pertemuan 15 — Latihan Individu: Validasi Konfigurasi (CORS_ORIGIN, PORT 70000), Preflight, & Graceful Timeout
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

export const bacaKonfigurasiLatihan = (env: NodeJS.ProcessEnv) => {
  const masalah: string[] = [];
  const nodeEnv = (env.NODE_ENV ?? "development").trim();
  if (!["development", "test", "production"].includes(nodeEnv)) {
    masalah.push(`NODE_ENV tidak sah: "${nodeEnv}"`);
  }

  const portMentah = (env.PORT ?? "3015").trim();
  const port = Number(portMentah);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    masalah.push(`PORT harus bilangan bulat 1 sampai 65535 (diterima "${portMentah}")`);
  }

  const corsOrigin = (env.CORS_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (corsOrigin.length === 0) {
    masalah.push("CORS_ORIGIN tidak boleh kosong");
  }

  const databaseUrl = (env.DATABASE_URL ?? "").trim();
  if (nodeEnv === "production" && databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  const batasTutupMs = Number((env.BATAS_TUTUP_MS ?? "10000").trim());
  if (!Number.isInteger(batasTutupMs) || batasTutupMs <= 0) {
    masalah.push("BATAS_TUTUP_MS harus bilangan bulat positif");
  }

  return {
    valid: masalah.length === 0,
    masalah,
    config:
      masalah.length === 0
        ? Object.freeze({
            lingkungan: nodeEnv,
            port,
            corsOrigin,
            databaseUrl: databaseUrl || "file:./prisma/dev.db",
            batasTutupMs,
          })
        : undefined,
  };
};

