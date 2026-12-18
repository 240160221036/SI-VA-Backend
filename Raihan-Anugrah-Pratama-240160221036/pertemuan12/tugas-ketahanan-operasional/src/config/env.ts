import "dotenv/config";

export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export type Konfigurasi = Readonly<{
  nodeEnv: Lingkungan;
  port: number;
  databaseUrl: string;
  logLevel: TingkatLog;
  corsOrigin: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
}>;

export class KonfigurasiError extends Error {
  readonly masalah: string[];
  constructor(masalah: string[]) {
    super(`Konfigurasi environment tidak valid:\n- ${masalah.join("\n- ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

const LINGKUNGAN_SAH = new Set<Lingkungan>(["development", "test", "production"]);
const LOG_LEVEL_SAH = new Set<TingkatLog>(["debug", "info", "warn", "error"]);

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv = process.env): Konfigurasi => {
  const masalah: string[] = [];

  const envRaw = typeof env.NODE_ENV === "string" ? env.NODE_ENV.trim() : "";
  const nodeEnv = (envRaw === "" ? "development" : envRaw) as Lingkungan;
  if (!LINGKUNGAN_SAH.has(nodeEnv)) {
    masalah.push(`NODE_ENV harus development, test, atau production, diterima "${envRaw}"`);
  }

  const portRaw = typeof env.PORT === "string" ? env.PORT.trim() : "";
  let port = 3012;
  if (portRaw !== "") {
    const angka = Number(portRaw);
    if (!Number.isInteger(angka) || angka <= 0 || angka > 65535) {
      masalah.push(`Konfigurasi PORT harus bilangan bulat 1–65535, diterima "${portRaw}"`);
    } else {
      port = angka;
    }
  }

  const dbRaw = typeof env.DATABASE_URL === "string" ? env.DATABASE_URL.trim() : "";
  const databaseUrl = dbRaw === "" && nodeEnv !== "production" ? "file:./prisma/dev.db" : dbRaw;
  if (databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  const logRaw = typeof env.LOG_LEVEL === "string" ? env.LOG_LEVEL.trim() : "";
  const logLevel = (logRaw === "" ? "info" : logRaw) as TingkatLog;
  if (!LOG_LEVEL_SAH.has(logLevel)) {
    masalah.push(`LOG_LEVEL harus debug, info, warn, atau error, diterima "${logRaw}"`);
  }

  const corsRaw = typeof env.CORS_ORIGIN === "string" ? env.CORS_ORIGIN : "http://localhost:5173";
  const corsOrigin = corsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const jwtSecret = typeof env.JWT_SECRET === "string" ? env.JWT_SECRET : "";
  if (Buffer.byteLength(jwtSecret) < 32) {
    masalah.push("JWT_SECRET wajib diisi minimal 32 byte pada environment");
  }

  const jwtExpiresIn =
    typeof env.JWT_EXPIRES_IN === "string" && env.JWT_EXPIRES_IN.trim() !== ""
      ? env.JWT_EXPIRES_IN.trim()
      : "15m";

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    nodeEnv,
    port,
    databaseUrl,
    logLevel,
    corsOrigin,
    jwtSecret,
    jwtExpiresIn,
  });
};

let cacheKonfigurasi: Konfigurasi | undefined;

export const ambilKonfigurasi = (): Konfigurasi => {
  if (!cacheKonfigurasi) {
    cacheKonfigurasi = bacaKonfigurasi(process.env);
  }
  return cacheKonfigurasi;
};

