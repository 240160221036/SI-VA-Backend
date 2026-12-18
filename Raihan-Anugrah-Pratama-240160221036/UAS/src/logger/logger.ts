import { ambilKonfigurasi, type TingkatLog } from "../config/env.ts";

const BOBOT: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set([
  "password",
  "passwordhash",
  "token",
  "authorization",
  "jwt_secret",
  "secret",
]);

export const redaksi = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);

  const hasil: Record<string, unknown> = {};
  for (const [kunci, isi] of Object.entries(nilai as Record<string, unknown>)) {
    hasil[kunci] = KUNCI_SENSITIF.has(kunci.toLowerCase()) ? "[REDACTED]" : redaksi(isi);
  }
  return hasil;
};

const tulis = (tingkat: TingkatLog, pesan: string, konteks: Record<string, unknown> = {}) => {
  let levelAktif: TingkatLog = "info";
  try {
    levelAktif = ambilKonfigurasi().logLevel;
  } catch {
    levelAktif = "info";
  }
  if (BOBOT[tingkat] < BOBOT[levelAktif]) return;

  const entri = {
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...(redaksi(konteks) as Record<string, unknown>),
  };
  const baris = `${JSON.stringify(entri)}\n`;
  if (tingkat === "warn" || tingkat === "error") {
    process.stderr.write(baris);
    return;
  }
  process.stdout.write(baris);
};

export const logger = {
  debug: (pesan: string, konteks?: Record<string, unknown>) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks?: Record<string, unknown>) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks?: Record<string, unknown>) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks?: Record<string, unknown>) => tulis("error", pesan, konteks),
};

