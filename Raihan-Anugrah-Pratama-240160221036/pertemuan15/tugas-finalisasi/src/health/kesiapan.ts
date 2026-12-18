import type { Konfigurasi } from "../config/env.ts";
import type { Lingkungan } from "../config/jenis.ts";

export type Kesiapan = {
  status: "siap" | "belum";
  uptimeDetik: number;
  versi: string;
  lingkungan: Lingkungan;
  pemeriksaan: {
    konfigurasi: boolean;
    database: boolean;
  };
};

export const hitungUptime = (mulaiPada: number, sekarang: number): number =>
  Math.max(0, Math.floor((sekarang - mulaiPada) / 1000));

export const susunKesiapan = (
  konfigurasi: Konfigurasi,
  mulaiPada: number,
  databaseOk = true,
  sekarang: number = Date.now(),
): Kesiapan => {
  const pemeriksaan = {
    konfigurasi: konfigurasi.port > 0 && konfigurasi.versi !== "",
    database: databaseOk,
  };
  const siap = Object.values(pemeriksaan).every(Boolean);
  return {
    status: siap ? "siap" : "belum",
    uptimeDetik: hitungUptime(mulaiPada, sekarang),
    versi: konfigurasi.versi,
    lingkungan: konfigurasi.lingkungan,
    pemeriksaan,
  };
};

