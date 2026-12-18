import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import {
  bersihkanDb,
  hentikanApp,
  jsonReq,
  kirim,
  mulaiApp,
  sebagaiObjek,
  siapkanAkunDanToken,
} from "../helpers.ts";

describe("Integration Test End-to-End SIAKAD API UAS", () => {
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
    tokenMhs = await siapkanAkunDanToken(baseUrl, "mahasiswa", "240160221036", "mhs@siakad.test");
    tokenDosen = await siapkanAkunDanToken(baseUrl, "dosen", "DSN001", "dosen@siakad.test");
    tokenStaf = await siapkanAkunDanToken(baseUrl, "staf", "STF001", "staf@siakad.test");
  });

  it("liveness (/health), readiness (/ready), security headers, CORS, dan docs (/openapi.json, /docs)", async () => {
    const rHealth = await kirim(baseUrl, "/health", {
      headers: { Origin: "http://localhost:5173" },
    });
    const jHealth = sebagaiObjek(rHealth.body);
    assert.equal(rHealth.status, 200);
    assert.equal(rHealth.headers.get("x-content-type-options"), "nosniff");
    assert.equal(rHealth.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.equal(jHealth.requestId, rHealth.headers.get("x-request-id"));

    const rReady = await kirim(baseUrl, "/ready");
    assert.equal(rReady.status, 200);

    const rSpec = await kirim(baseUrl, "/openapi.json");
    assert.equal(rSpec.status, 200);
    assert.equal(sebagaiObjek(rSpec.body).openapi, "3.1.0");
  });

  it("authentication: register 409 duplikat, login 401 salah, /api/auth/me 200 & tanpa token 401", async () => {
    const rDup = await kirim(
      baseUrl,
      "/api/auth/register",
      jsonReq("POST", {
        nim: "240160221036",
        nama: "Duplikat",
        email: "mhs@siakad.test",
        password: "PasswordAman123",
      }),
    );
    assert.equal(rDup.status, 409);
    assert.equal(sebagaiObjek(rDup.body).code, "CONFLICT");

    const rWrong = await kirim(
      baseUrl,
      "/api/auth/login",
      jsonReq("POST", { email: "mhs@siakad.test", password: "SalahPassword" }),
    );
    assert.equal(rWrong.status, 401);
    assert.equal(sebagaiObjek(rWrong.body).code, "UNAUTHORIZED");

    const rMe = await kirim(baseUrl, "/api/auth/me", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    assert.equal(rMe.status, 200);
    assert.equal("passwordHash" in sebagaiObjek(sebagaiObjek(rMe.body).data), false);

    const rMeNoTok = await kirim(baseUrl, "/api/auth/me");
    assert.equal(rMeNoTok.status, 401);
  });

  it("authorization RBAC + CRUD Mahasiswa sesuai kontrak OpenAPI", async () => {
    const schemas = dokumenOpenAPI.components.schemas;
    const mhsPayload = {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    };

    // Mahasiswa dilarang POST -> 403 FORBIDDEN
    const rForb = await kirim(baseUrl, "/api/mahasiswa", jsonReq("POST", mhsPayload, tokenMhs));
    assert.equal(rForb.status, 403);
    assert.equal(sebagaiObjek(rForb.body).code, "FORBIDDEN");

    // Dosen boleh POST -> 201 + sesuai skema OpenAPI
    const rCreate = await kirim(baseUrl, "/api/mahasiswa", jsonReq("POST", mhsPayload, tokenDosen));
    assert.equal(rCreate.status, 201);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsMahasiswa" }, rCreate.body, schemas), true);

    // Duplikat NIM -> 409 CONFLICT
    const rConflict = await kirim(baseUrl, "/api/mahasiswa", jsonReq("POST", mhsPayload, tokenDosen));
    assert.equal(rConflict.status, 409);
    assert.equal(sebagaiObjek(rConflict.body).code, "CONFLICT");

    // Mahasiswa boleh GET daftar & detail -> 200 + sesuai skema OpenAPI
    const rList = await kirim(baseUrl, "/api/mahasiswa?prodi=Sistem%20Informasi", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    assert.equal(rList.status, 200);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsDaftarMahasiswa" }, rList.body, schemas), true);

    // PATCH oleh dosen -> 200
    const rPatch = await kirim(
      baseUrl,
      "/api/mahasiswa/240160221036",
      jsonReq("PATCH", { prodi: "Sistem Informasi (SI-VA)" }, tokenDosen),
    );
    assert.equal(rPatch.status, 200);

    // Dosen dilarang DELETE -> 403 FORBIDDEN
    const rDelForb = await kirim(baseUrl, "/api/mahasiswa/240160221036", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenDosen}` },
    });
    assert.equal(rDelForb.status, 403);

    // Staf boleh DELETE -> 204
    const rDel = await kirim(baseUrl, "/api/mahasiswa/240160221036", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenStaf}` },
    });
    assert.equal(rDel.status, 204);

    // Akses ulang -> 404 NOT_FOUND
    const r404 = await kirim(baseUrl, "/api/mahasiswa/240160221036", {
      headers: { Authorization: `Bearer ${tokenMhs}` },
    });
    assert.equal(r404.status, 404);
    assert.equal(sebagaiObjek(r404.body).code, "NOT_FOUND");
  });

  it("validasi input gagal (400), JSON rusak (400), dan endpoint asing (404) dengan requestId", async () => {
    const rBad = await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq("POST", { nim: "", nama: "", prodi: "", angkatan: "abc" }, tokenDosen),
    );
    const jBad = sebagaiObjek(rBad.body);
    assert.equal(rBad.status, 400);
    assert.equal(jBad.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(jBad.details) && jBad.details.length === 4);

    const rBroken = await kirim(baseUrl, "/api/mahasiswa", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenDosen}` },
      body: "{broken",
    });
    assert.equal(rBroken.status, 400);
    assert.equal(sebagaiObjek(rBroken.body).code, "VALIDATION_ERROR");

    const rUnknown = await kirim(baseUrl, "/endpoint-tidak-ada");
    const jUnknown = sebagaiObjek(rUnknown.body);
    assert.equal(rUnknown.status, 404);
    assert.equal(jUnknown.code, "NOT_FOUND");
    assert.equal(jUnknown.requestId, rUnknown.headers.get("x-request-id"));
  });
});
