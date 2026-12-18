/**
 * Pertemuan 8 — Latihan Individu: Uji Persistensi Lintas Restart Server
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

import { spawn } from "node:child_process";
import path from "node:path";

const utsDir = path.resolve(import.meta.dirname, "..", "uts", "240160221036-Raihan");
const TEST_PORT = 3208;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

const startUtsServer = async () => {
  const proc = spawn("node", ["--experimental-strip-types", "server.ts"], {
    cwd: utsDir,
    env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: "test" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((r) => setTimeout(r, 1500));
  return proc;
};

async function runPersistenceTest() {
  console.log("=== UJI PERSISTENSI DATABASE LINTAS RESTART (PERTEMUAN 8) ===");
  const nimUji = "240160229999";

  // Sesi 1: Nyalakan server -> Buat data -> Matikan server
  let srv = await startUtsServer();
  try {
    await fetch(`${BASE_URL}/mahasiswa/${nimUji}`, { method: "DELETE" });
    const createRes = await fetch(`${BASE_URL}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: nimUji,
        nama: "Uji Persistensi Raihan",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    if (createRes.status !== 201) {
      throw new Error(`Gagal POST awal: status ${createRes.status}`);
    }
    console.log("[SESI 1] POST berhasil -> 201 Created. Mematikan server...");
  } finally {
    srv.kill();
    await new Promise((r) => setTimeout(r, 500));
  }

  // Sesi 2: Restart server baru -> Ambil data dari SQLite -> Bersihkan
  srv = await startUtsServer();
  try {
    const getRes = await fetch(`${BASE_URL}/mahasiswa/${nimUji}`);
    const getJson = await getRes.json();
    if (getRes.status !== 200 || getJson.data?.nim !== nimUji) {
      throw new Error("Data hilang setelah server di-restart!");
    }
    console.log(`[SESI 2] Data tetap ada setelah restart -> 200 OK (${getJson.data.nama})`);

    const delRes = await fetch(`${BASE_URL}/mahasiswa/${nimUji}`, { method: "DELETE" });
    if (delRes.status !== 204) {
      throw new Error(`Cleanup DELETE gagal: ${delRes.status}`);
    }
    console.log("[CLEANUP] Data uji dibersihkan -> 204 No Content");
    console.log("HASIL UJI PERSISTENSI: LULUS");
  } finally {
    srv.kill();
  }
}

runPersistenceTest().catch((err) => {
  console.error("Uji persistensi gagal:", err);
  process.exit(1);
});

