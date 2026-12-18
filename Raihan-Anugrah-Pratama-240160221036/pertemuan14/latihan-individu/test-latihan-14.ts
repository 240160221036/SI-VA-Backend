import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  operasiDocsLatihan,
  skemaErrorLatihan,
  skemaMahasiswaLatihan,
  validasiSederhana,
} from "./latihan-14.ts";

describe("Latihan Individu Pertemuan 14 — Skema Opsional, Error INTERNAL, & DELETE", () => {
  it("menerima field opsional fakultas pada skema Mahasiswa", () => {
    const ok = validasiSederhana(skemaMahasiswaLatihan, {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
      fakultas: "Ilmu Komputer",
    });
    assert.equal(ok, true);
  });

  it("skema ResponsError menerima contoh dengan code INTERNAL", () => {
    const ok = validasiSederhana(skemaErrorLatihan, {
      success: false,
      code: "INTERNAL",
      message: "Terjadi kesalahan pada server",
      requestId: "123e4567-e89b-12d3-a456-426614174000",
    });
    assert.equal(ok, true);
  });

  it("mencantumkan status 429 pada POST dan status 204/404 pada DELETE", () => {
    assert.ok("429" in operasiDocsLatihan["post /api/mahasiswa"].responses);
    assert.ok("204" in operasiDocsLatihan["delete /api/mahasiswa/{nim}"].responses);
    assert.ok("404" in operasiDocsLatihan["delete /api/mahasiswa/{nim}"].responses);
  });
});

