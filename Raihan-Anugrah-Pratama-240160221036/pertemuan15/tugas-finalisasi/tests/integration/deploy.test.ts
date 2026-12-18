import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { getPrisma } from "../../src/config/client.ts";
import { hentikanApp, mulaiApp } from "../helpers.ts";

describe("Integration Test Deployment, Health, Readiness, & CRUD Mahasiswa (Pertemuan 15)", () => {
  let server: Server;
  let baseUrl: string;

  before(async () => {
    const started = await mulaiApp();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await getPrisma().mahasiswa.deleteMany({});
    await hentikanApp(server);
  });

  beforeEach(async () => {
    await getPrisma().mahasiswa.deleteMany({});
  });

  it("GET /health dan GET /ready mengembalikan status 200 dengan X-Request-Id", async () => {
    const rHealth = await fetch(`${baseUrl}/health`);
    const jHealth = (await rHealth.json()) as { success: boolean; requestId: string };
    assert.equal(rHealth.status, 200);
    assert.equal(jHealth.success, true);
    assert.equal(jHealth.requestId, rHealth.headers.get("x-request-id"));

    const rReady = await fetch(`${baseUrl}/ready`);
    const jReady = (await rReady.json()) as { success: boolean; data: { status: string } };
    assert.equal(rReady.status, 200);
    assert.equal(jReady.data.status, "siap");
  });

  it("alur CRUD mahasiswa berjalan dan error terpetakan seragam", async () => {
    const rPost = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    assert.equal(rPost.status, 201);

    const rBad = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nim: "" }),
    });
    const jBad = (await rBad.json()) as { code: string };
    assert.equal(rBad.status, 400);
    assert.equal(jBad.code, "VALIDATION_ERROR");
  });
});

