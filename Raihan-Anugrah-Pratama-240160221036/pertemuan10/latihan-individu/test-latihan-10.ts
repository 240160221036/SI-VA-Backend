import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buatJwt, cekAksesEndpointStaf, verifikasiJwt } from "./latihan-10.ts";

const SECRET = "rahasia-latihan-pertemuan-10-minimal-32-byte-aman";

describe("Latihan Individu Pertemuan 10 — Role Staf, Tamper, & Exp Verification", () => {
  it("mengizinkan akses endpoint staf dengan token role staf yang valid (200)", () => {
    const tokenStaf = buatJwt(10, "staf", SECRET, 900);
    const res = cekAksesEndpointStaf(`Bearer ${tokenStaf}`, SECRET);
    assert.equal(res.status, 200);
    assert.equal((res.body.data as { role: string }).role, "staf");
  });

  it("menolak request tanpa token dengan status 401", () => {
    const res = cekAksesEndpointStaf(undefined, SECRET);
    assert.equal(res.status, 401);
  });

  it("menolak token yang dimodifikasi satu karakter dengan status 401", () => {
    const tokenStaf = buatJwt(10, "staf", SECRET, 900);
    const tampered = tokenStaf.slice(0, -1) + (tokenStaf.endsWith("A") ? "B" : "A");
    const res = cekAksesEndpointStaf(`Bearer ${tampered}`, SECRET);
    assert.equal(res.status, 401);
  });

  it("menolak token yang sudah kedaluwarsa (exp <= now) dengan status 401", () => {
    const tokenExpired = buatJwt(10, "staf", SECRET, -60);
    const verif = verifikasiJwt(tokenExpired, SECRET);
    assert.equal(verif.valid, false);
    const res = cekAksesEndpointStaf(`Bearer ${tokenExpired}`, SECRET);
    assert.equal(res.status, 401);
  });

  it("menolak token valid ber-role mahasiswa/dosen dengan status 403 Forbidden", () => {
    const tokenMhs = buatJwt(11, "mahasiswa", SECRET, 900);
    const resMhs = cekAksesEndpointStaf(`Bearer ${tokenMhs}`, SECRET);
    assert.equal(resMhs.status, 403);

    const tokenDosen = buatJwt(12, "dosen", SECRET, 900);
    const resDosen = cekAksesEndpointStaf(`Bearer ${tokenDosen}`, SECRET);
    assert.equal(resDosen.status, 403);
  });
});

