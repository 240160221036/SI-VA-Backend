import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import type { Server } from "node:http";
import {
  bersihkanDb,
  hentikanApp,
  jsonReq,
  kirim,
  mulaiApp,
  sebagaiObjek,
  siapkanAkunDanToken,
} from "../helpers.ts";

describe("Integration Test REST API Mahasiswa & Auth (Pertemuan 13)", () => {
  let server: Server;
  let baseUrl: string;
  let tokenMhs: string;
  let tokenDosen: string;
  let tokenStaf: string;

  before(async () => {
    const started = await mulaiApp();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await bersihkanDb();
    await hentikanApp(server);
  });

  beforeEach(async () => {
    await bersihkanDb();
    tokenMhs = await siapkanAkunDanToken(baseUrl, "mahasiswa", "240160221036", "mhs@test.local");
    tokenDosen = await siapkanAkunDanToken(baseUrl, "dosen", "DSN001", "dosen@test.local");
    tokenStaf = await siapkanAkunDanToken(baseUrl, "staf", "STF001", "staf@test.local");
  });

  it("GET /health mengembalikan 200 dengan X-Request-Id yang identik di header dan body", async () => {
    const res = await kirim(baseUrl, "/health");
    const isi = sebagaiObjek(res.body);
    const headerId = res.headers.get("x-request-id") ?? "";
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.match(headerId, /^[0-9a-f-]{36}$/);
    assert.equal(isi.requestId, headerId);
  });

  it("POST /auth/login menolak password salah (401 UNAUTHORIZED)", async () => {
    const res = await kirim(
      baseUrl,
      "/auth/login",
      jsonReq("POST", { email: "mhs@test.local", password: "SalahPassword" }),
    );
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 401);
    assert.equal(isi.code, "UNAUTHORIZED");
  });

  it("GET /api/mahasiswa menolak request tanpa token (401 UNAUTHORIZED)", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 401);
    assert.equal(isi.code, "UNAUTHORIZED");
  });

  it("POST /api/mahasiswa menolak role mahasiswa (403 FORBIDDEN)", async () => {
    const res = await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq(
        "POST",
        { nim: "240160221036", nama: "Raihan", prodi: "Sistem Informasi", angkatan: 2024 },
        tokenMhs,
      ),
    );
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 403);
    assert.equal(isi.code, "FORBIDDEN");
  });

  it("POST /api/mahasiswa oleh dosen berhasil (201) dan menolak duplikat NIM (409 CONFLICT)", async () => {
    const payload = {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    };
    const r1 = await kirim(baseUrl, "/api/mahasiswa", jsonReq("POST", payload, tokenDosen));
    const j1 = sebagaiObjek(r1.body);
    assert.equal(r1.status, 201);
    assert.equal(j1.success, true);

    const r2 = await kirim(baseUrl, "/api/mahasiswa", jsonReq("POST", payload, tokenDosen));
    const j2 = sebagaiObjek(r2.body);
    assert.equal(r2.status, 409);
    assert.equal(j2.code, "CONFLICT");
  });

  it("POST /api/mahasiswa menolak input tidak valid (400 VALIDATION_ERROR) dengan details", async () => {
    const res = await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq("POST", { nim: "", nama: "", prodi: "", angkatan: "abc" }, tokenDosen),
    );
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details) && isi.details.length >= 3);
  });

  it("GET /api/mahasiswa dan filter ?prodi=...&angkatan=... mengembalikan hasil tepat", async () => {
    await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq(
        "POST",
        { nim: "240160221036", nama: "Raihan Anugrah Pratama", prodi: "Sistem Informasi", angkatan: 2024 },
        tokenDosen,
      ),
    );
    await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq(
        "POST",
        { nim: "240160221057", nama: "Sarah Azkiya", prodi: "Teknik Informatika", angkatan: 2023 },
        tokenDosen,
      ),
    );

    const res = await kirim(baseUrl, "/api/mahasiswa?prodi=Sistem%20Informasi&angkatan=2024", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal((isi.data as Array<{ nim: string }>).length, 1);
    assert.equal((isi.data as Array<{ nim: string }>)[0].nim, "240160221036");
  });

  it("GET /api/mahasiswa/999999 tidak ditemukan mengembalikan 404 NOT_FOUND", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa/999999", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 404);
    assert.equal(isi.code, "NOT_FOUND");
  });

  it("PATCH /api/mahasiswa/:nim berhasil (200) dan DELETE oleh staf berhasil (204) lalu 404", async () => {
    await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq(
        "POST",
        { nim: "240160221036", nama: "Raihan", prodi: "Sistem Informasi", angkatan: 2024 },
        tokenDosen,
      ),
    );

    const rPatch = await kirim(
      baseUrl,
      "/api/mahasiswa/240160221036",
      jsonReq("PATCH", { nama: "Raihan Anugrah Pratama" }, tokenDosen),
    );
    assert.equal(rPatch.status, 200);

    const rDel = await kirim(baseUrl, "/api/mahasiswa/240160221036", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenStaf}` },
    });
    assert.equal(rDel.status, 204);

    const rAfter = await kirim(baseUrl, "/api/mahasiswa/240160221036", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    assert.equal(rAfter.status, 404);
  });

  it("Endpoint tidak terdaftar mengembalikan 404 NOT_FOUND dengan requestId", async () => {
    const res = await kirim(baseUrl, "/tidak-ada");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 404);
    assert.equal(isi.code, "NOT_FOUND");
    assert.equal(isi.requestId, res.headers.get("x-request-id"));
  });
});

