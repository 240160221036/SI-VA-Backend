import { existsSync } from "node:fs";
import path from "node:path";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../src/config/env.ts";

const VERSI_MINIMUM = 22;
const akar = path.resolve(import.meta.dirname, "..");

const muatEnvLokal = (): boolean => {
  const berkas = path.join(akar, ".env");
  if (!existsSync(berkas)) return false;
  process.loadEnvFile(berkas);
  return true;
};

const periksaVersiNode = (masalah: string[]): string => {
  const versi = process.versions.node;
  const mayor = Number.parseInt(versi.split(".")[0] ?? "0", 10);
  if (!Number.isInteger(mayor) || mayor < VERSI_MINIMUM) {
    masalah.push(`Node.js minimal versi ${VERSI_MINIMUM} (terpasang ${versi})`);
  }
  return versi;
};

const periksaHasilBuild = (masalah: string[], lingkungan: string): boolean => {
  const keluaran = path.join(akar, "dist", "server.js");
  if (lingkungan !== "production") return existsSync(keluaran);
  if (!existsSync(keluaran)) {
    masalah.push("dist/server.js belum ada; jalankan npm run build sebelum deploy");
    return false;
  }
  return true;
};

const jalankan = (): number => {
  const envLokal = muatEnvLokal();
  const masalah: string[] = [];
  const versiNode = periksaVersiNode(masalah);

  let konfigurasi;
  try {
    konfigurasi = bacaKonfigurasi(process.env);
  } catch (galat) {
    if (galat instanceof KonfigurasiError) {
      masalah.push(...galat.masalah);
      konfigurasi = undefined;
    } else {
      throw galat;
    }
  }

  const buildSiap =
    konfigurasi === undefined
      ? false
      : periksaHasilBuild(masalah, konfigurasi.lingkungan);

  const ringkasan = {
    node: versiNode,
    envLokal,
    lingkungan: konfigurasi?.lingkungan ?? "(tidak valid)",
    port: konfigurasi?.port ?? "-",
    versi: konfigurasi?.versi ?? "-",
    logLevel: konfigurasi?.logLevel ?? "-",
    databaseUrl:
      konfigurasi === undefined ? "-" : samarkanDatabaseUrl(konfigurasi.databaseUrl),
    buildSiap,
    masalah,
  };

  process.stdout.write(`${JSON.stringify(ringkasan, null, 2)}\n`);
  if (masalah.length > 0) {
    process.stderr.write(`preflight gagal: ${masalah.length} masalah ditemukan\n`);
    return 1;
  }
  process.stdout.write("preflight lulus: konfigurasi dan hasil build siap\n");
  return 0;
};

process.exitCode = jalankan();

