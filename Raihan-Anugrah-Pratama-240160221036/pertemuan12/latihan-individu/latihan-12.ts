/**
 * Pertemuan 12 — Latihan Individu: AppError (NOT_FOUND & FORBIDDEN), Redaksi Log, & Filter Log Level
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;

  constructor(pesan: string, statusCode: number, code: KodeError, details?: unknown) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const notFoundError = (pesan = "Resource tidak ditemukan") =>
  new AppError(pesan, 404, "NOT_FOUND");

export const forbiddenError = (pesan = "Akses ditolak untuk role ini") =>
  new AppError(pesan, 403, "FORBIDDEN");

export type TingkatLog = "debug" | "info" | "warn" | "error";

const BOBOT_LOG: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const KUNCI_SENSITIF = new Set(["password", "passwordhash", "token", "authorization", "jwt_secret"]);

export const redaksiKonteks = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksiKonteks);
  const hasil: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(nilai as Record<string, unknown>)) {
    hasil[k] = KUNCI_SENSITIF.has(k.toLowerCase()) ? "[REDACTED]" : redaksiKonteks(v);
  }
  return hasil;
};

export const buatLogger = (levelMin: TingkatLog, sink: string[]) => {
  const tulis = (tingkat: TingkatLog, pesan: string, konteks: Record<string, unknown> = {}) => {
    if (BOBOT_LOG[tingkat] < BOBOT_LOG[levelMin]) return;
    const entri = {
      waktu: new Date().toISOString(),
      tingkat,
      pesan,
      ...(redaksiKonteks(konteks) as Record<string, unknown>),
    };
    sink.push(JSON.stringify(entri));
  };
  return {
    debug: (m: string, c?: Record<string, unknown>) => tulis("debug", m, c),
    info: (m: string, c?: Record<string, unknown>) => tulis("info", m, c),
    warn: (m: string, c?: Record<string, unknown>) => tulis("warn", m, c),
    error: (m: string, c?: Record<string, unknown>) => tulis("error", m, c),
  };
};

export const validasiPortEnv = (portMentah: string | undefined): number => {
  const nilai = typeof portMentah === "string" ? portMentah.trim() : "";
  if (nilai === "") return 3012;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0 || angka > 65535) {
    throw new Error(`Konfigurasi PORT harus bilangan bulat 1–65535, diterima "${nilai}"`);
  }
  return angka;
};

