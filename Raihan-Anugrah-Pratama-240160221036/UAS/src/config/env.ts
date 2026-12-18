export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export class KonfigurasiError extends Error {
  readonly masalah: string[];
  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

export type Konfigurasi = {
  lingkungan: Lingkungan;
  port: number;
  versi: string;
  namaAplikasi: string;
  logLevel: TingkatLog;
  databaseUrl: string;
  corsOrigin: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  rateLimitWindowMs: number;
  rateLimitMax: number;
};

const bacaTeks = (env: NodeJS.ProcessEnv, nama: string): string => {
  const mentah = env[nama];
  return typeof mentah === "string" ? mentah.trim() : "";
};

const bacaAngka = (
  env: NodeJS.ProcessEnv,
  nama: string,
  bawaan: number,
  maks: number,
  masalah: string[],
): number => {
  const nilai = bacaTeks(env, nama);
  if (nilai === "") return bawaan;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka < 1 || angka > maks) {
    masalah.push(`${nama} harus bilangan bulat 1 sampai ${maks} (diterima "${nilai}")`);
    return bawaan;
  }
  return angka;
};

export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv): Konfigurasi => {
  const masalah: string[] = [];

  const envRaw = bacaTeks(env, "NODE_ENV");
  let lingkungan: Lingkungan = "development";
  if (envRaw !== "") {
    if (envRaw === "development" || envRaw === "test" || envRaw === "production") {
      lingkungan = envRaw;
    } else {
      masalah.push(`NODE_ENV harus development, test, atau production (diterima "${envRaw}")`);
    }
  }

  const port = bacaAngka(env, "PORT", 3016, 65535, masalah);
  const rateLimitWindowMs = bacaAngka(env, "RATE_LIMIT_WINDOW_MS", 15_000, 3_600_000, masalah);
  const rateLimitMax = bacaAngka(env, "RATE_LIMIT_MAX", 100, 10_000, masalah);

  const logRaw = bacaTeks(env, "LOG_LEVEL").toLowerCase();
  let logLevel: TingkatLog = "info";
  if (logRaw !== "") {
    if (logRaw === "debug" || logRaw === "info" || logRaw === "warn" || logRaw === "error") {
      logLevel = logRaw;
    } else {
      masalah.push(`LOG_LEVEL harus debug, info, warn, atau error (diterima "${logRaw}")`);
    }
  }

  const versi = bacaTeks(env, "APP_VERSION") || "1.0.0";
  const namaAplikasi = bacaTeks(env, "APP_NAME") || "SIAKAD API Mahasiswa";
  const databaseUrlRaw = bacaTeks(env, "DATABASE_URL");
  if (lingkungan === "production" && databaseUrlRaw === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }
  const databaseUrl = databaseUrlRaw === "" ? "file:./prisma/dev.db" : databaseUrlRaw;

  const corsRaw = bacaTeks(env, "CORS_ORIGIN") || "http://localhost:5173";
  const corsOrigin = corsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const jwtSecret = typeof env.JWT_SECRET === "string" ? env.JWT_SECRET : "";
  if (Buffer.byteLength(jwtSecret) < 32) {
    masalah.push("JWT_SECRET wajib diisi minimal 32 byte pada environment");
  }
  const jwtExpiresIn = bacaTeks(env, "JWT_EXPIRES_IN") || "15m";

  if (masalah.length > 0) throw new KonfigurasiError(masalah);

  return Object.freeze({
    lingkungan,
    port,
    versi,
    namaAplikasi,
    logLevel,
    databaseUrl,
    corsOrigin,
    jwtSecret,
    jwtExpiresIn,
    rateLimitWindowMs,
    rateLimitMax,
  });
};

let cache: Konfigurasi | undefined;

export const ambilKonfigurasi = (): Konfigurasi => {
  cache ??= bacaKonfigurasi(process.env);
  return cache;
};

