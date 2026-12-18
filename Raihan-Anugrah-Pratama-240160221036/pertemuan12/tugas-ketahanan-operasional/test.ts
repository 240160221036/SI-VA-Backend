import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.JWT_SECRET = process.env.JWT_SECRET || randomBytes(32).toString("hex");
process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "warn";

const { app, prisma } = await import("./app.ts");
const { bacaKonfigurasi, KonfigurasiError } = await import("./src/config/env.ts");

async function runTests() {
  const server: Server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port gagal didapat");
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  let passed = 0;
  let failed = 0;
  const check = (cond: boolean, label: string) => {
    if (cond) {
      console.log(`[PASS] ${label}`);
      passed++;
    } else {
      console.error(`[FAIL] ${label}`);
      failed++;
    }
  };

  try {
    await prisma.pengguna.deleteMany({ where: { email: "dosen@p12.test" } });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });

    // 1. Konfigurasi tidak valid -> KonfigurasiError dengan seluruh daftar masalah
    let errMsg = "";
    try {
      bacaKonfigurasi({ PORT: "abc", NODE_ENV: "prod", JWT_SECRET: "pendek" });
    } catch (err) {
      if (err instanceof KonfigurasiError) errMsg = err.masalah.join("; ");
    }
    check(
      errMsg.includes("PORT") && errMsg.includes("NODE_ENV") && errMsg.includes("JWT_SECRET"),
      "1. bacaKonfigurasi melaporkan seluruh error konfigurasi sekaligus",
    );

    // Setup akun dosen
    await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "DOSEN12",
        nama: "Dosen Ketahanan",
        email: "dosen@p12.test",
        password: "PasswordKuat123",
      }),
    });
    await prisma.pengguna.update({ where: { email: "dosen@p12.test" }, data: { role: "dosen" } });
    const lRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "dosen@p12.test", password: "PasswordKuat123" }),
    });
    const token = (await lRes.json()).data.token as string;

    // 2. X-Request-Id cocok antara header dan body
    const rHealth = await fetch(`${baseUrl}/health`);
    const jHealth = await rHealth.json();
    check(
      rHealth.status === 200 &&
        jHealth.requestId === rHealth.headers.get("x-request-id"),
      "2. GET /health memiliki X-Request-Id identik di header & body",
    );

    // 3. POST valid (201) & duplikat Prisma P2002 -> 409 CONFLICT
    const payload = {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    };
    const rCreate = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const rConflict = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const jConflict = await rConflict.json();
    check(
      rCreate.status === 201 &&
        rConflict.status === 409 &&
        jConflict.code === "CONFLICT" &&
        typeof jConflict.requestId === "string",
      "3. Prisma P2002 dipetakan terpusat menjadi 409 CONFLICT + requestId",
    );

    // 4. PATCH NIM tidak ada -> Prisma P2025 -> 404 NOT_FOUND
    const rP2025 = await fetch(`${baseUrl}/api/mahasiswa/9999999999`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ nama: "Tidak Ada" }),
    });
    const jP2025 = await rP2025.json();
    check(
      rP2025.status === 404 && jP2025.code === "NOT_FOUND",
      "4. Prisma P2025 dipetakan terpusat menjadi 404 NOT_FOUND",
    );

    // 5. Endpoint asing -> notFoundMiddleware -> 404 NOT_FOUND + requestId
    const r404 = await fetch(`${baseUrl}/tidak-ada`);
    const j404 = await r404.json();
    check(
      r404.status === 404 &&
        j404.code === "NOT_FOUND" &&
        j404.requestId === r404.headers.get("x-request-id"),
      "5. GET /tidak-ada diteruskan ke error handler -> 404 NOT_FOUND",
    );

    // 6. Body JSON rusak -> 400 VALIDATION_ERROR
    const rBroken = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: "{broken",
    });
    const jBroken = await rBroken.json();
    assert.equal(rBroken.status, 400);
    check(
      jBroken.code === "VALIDATION_ERROR",
      "6. Body JSON rusak -> 400 VALIDATION_ERROR",
    );

    console.log(`\nHASIL PERTEMUAN 12: ${passed} PASS, ${failed} FAIL`);
  } finally {
    await prisma.pengguna.deleteMany({ where: { email: "dosen@p12.test" } });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });
    await prisma.$disconnect();
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

