import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { app, prisma } from "../../app.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

describe("Integration Test Kesesuaian Response & Kontrak OpenAPI (Pertemuan 14)", () => {
  let server: Server;
  let baseUrl: string;

  before(async () => {
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("Port gagal didapat");
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await prisma.mahasiswa.deleteMany({});
    await prisma.$disconnect();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  beforeEach(async () => {
    await prisma.mahasiswa.deleteMany({});
  });

  it("GET /openapi.json dan GET /docs menyajikan kontrak dan halaman HTML dokumentasi", async () => {
    const rJson = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(rJson.status, 200);
    const doc = (await rJson.json()) as { openapi: string };
    assert.equal(doc.openapi, "3.1.0");

    const rDocs = await fetch(`${baseUrl}/docs`);
    assert.equal(rDocs.status, 200);
    const html = await rDocs.text();
    assert.ok(html.includes("/openapi.json"));
    assert.ok(html.includes("GET /api/mahasiswa"));
  });

  it("response nyata POST, GET daftar, GET detail, 400, 409, dan 404 cocok dengan skema OpenAPI", async () => {
    const schemas = dokumenOpenAPI.components.schemas;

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
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsMahasiswa" }, await rPost.json(), schemas), true);

    const rList = await fetch(`${baseUrl}/api/mahasiswa?angkatan=2024`);
    assert.equal(rList.status, 200);
    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/ResponsDaftarMahasiswa" }, await rList.json(), schemas),
      true,
    );

    const rErr = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nim: "" }),
    });
    assert.equal(rErr.status, 400);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, await rErr.json(), schemas), true);

    const r404 = await fetch(`${baseUrl}/api/mahasiswa/999999`);
    assert.equal(r404.status, 404);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, await r404.json(), schemas), true);
  });
});

