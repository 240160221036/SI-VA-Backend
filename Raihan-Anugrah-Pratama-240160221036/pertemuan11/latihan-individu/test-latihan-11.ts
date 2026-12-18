import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  RateLimiterSederhana,
  cariDenganParameterized,
  cekCorsOrigin,
  validasiMahasiswaKetat,
} from "./latihan-11.ts";

describe("Latihan Individu Pertemuan 11 — Hardening Security API", () => {
  it("menerapkan rate limit lebih ketat pada endpoint POST dan menolak permintaan berlebih dengan 429", () => {
    const postLimiter = new RateLimiterSederhana(3, 15_000);
    const t = 1_000_000;
    assert.equal(postLimiter.periksa("127.0.0.1", t).status, 200);
    assert.equal(postLimiter.periksa("127.0.0.1", t + 10).status, 200);
    assert.equal(postLimiter.periksa("127.0.0.1", t + 20).status, 200);
    // Request ke-4 ditolak 429
    const blocked = postLimiter.periksa("127.0.0.1", t + 30);
    assert.equal(blocked.diizinkan, false);
    assert.equal(blocked.status, 429);
  });

  it("menolak nama terlalu pendek (< 3 karakter) dan integer overflow", () => {
    const errors = validasiMahasiswaKetat({
      nim: "240160221036",
      nama: "AB",
      prodi: "Sistem Informasi",
      angkatan: 2147483648,
    });
    assert.equal(errors.length, 2);
  });

  it("hanya mengizinkan Origin CORS terdaftar dan menolak origin asing", () => {
    const whitelist = ["http://localhost:5173"];
    assert.equal(cekCorsOrigin("http://localhost:5173", whitelist), "http://localhost:5173");
    assert.equal(cekCorsOrigin("https://evil.test", whitelist), null);
  });

  it("memperlakukan payload SQL injection sebagai string literal biasa", () => {
    const rows = [
      { nim: "240160221036", nama: "Raihan Anugrah Pratama" },
      { nim: "240160221057", nama: "Sarah Azkiya" },
    ];
    const hasil = cariDenganParameterized(rows, "' OR '1'='1");
    assert.deepEqual(hasil, []);
  });
});

