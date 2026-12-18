import type { Lingkungan, TingkatLog } from "./jenis.ts";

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
};

const bacaTeks = (env: NodeJS.ProcessEnv, nama: string): string => {
  const mentah = env[nama];
  return typeof mentah === "string" ? mentah.trim() : "";
};

const bacaLingkungan = (env: NodeJS.ProcessEnv, masalah: string[]): Lingkungan => {
  const nilai = bacaTeks(env, "NODE_ENV");
  if (nilai === "") return "development";
  if (nilai === "development" || nilai === "test" || nilai === "production") return nilai;
  masalah.push(`NODE_ENV harus development, test, atau production (diterima "${nilai}")`);
  return "development";
};

const bacaPort = (env: NodeJS.ProcessEnv, masalah: string[]): number => {
  const nilai = bacaTeks(env, "PORT");
  if (nilai === "") return 3015;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka < 1 || angka > 65535) {
    masalah.push(`PORT harus bilangan bulat 1 sampai 65535 (diterima "${nilai}")`);
    return 3015;
  }
  return angka;
};

const bacaTingkatLog = (env: NodeJS.ProcessEnv, masalah: string[]): TingkatLog => {
  const nilai = bacaTeks(env, "LOG_LEVEL").toLowerCase();
  if (nilai === "") return "info";
  if (nilai === "debug" || nilai === "info" || nilai === "warn" || nilai === "error") return nilai;
  masalah.push(`LOG_LEVEL harus debug, info, warn, atau error (diterima "${nilai}")`);
  return "info";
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
  const lingkungan = bacaLingkungan(env, masalah);
  const port = bacaPort(env, masalah);
  const logLevel = bacaTingkatLog(env, masalah);
  const versi = bacaTeks(env, "APP_VERSION") || "1.0.0";
  const namaAplikasi = bacaTeks(env, "APP_NAME") || "Sistem Informasi Akademik API";
  const databaseUrl = bacaTeks(env, "DATABASE_URL");
  const corsRaw = bacaTeks(env, "CORS_ORIGIN") || "http://localhost:5173";
  const corsOrigin = corsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (lingkungan === "production" && databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  if (masalah.length > 0) throw new KonfigurasiError(masalah);

  return Object.freeze({
    lingkungan,
    port,
    versi,
    namaAplikasi,
    logLevel,
    databaseUrl: databaseUrl === "" ? "file:./prisma/dev.db" : databaseUrl,
    corsOrigin,
  });
};

let tersimpan: Konfigurasi | undefined;

export const ambilKonfigurasi = (): Konfigurasi => {
  tersimpan ??= bacaKonfigurasi(process.env);
  return tersimpan;
};

