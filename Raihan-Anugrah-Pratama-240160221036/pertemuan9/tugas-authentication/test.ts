import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { app, prisma } from "./app.ts";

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
    await prisma.pengguna.deleteMany({
      where: { email: { in: ["raihan@akademik.test", "dupnim@akademik.test"] } },
    });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });

    // 1. Register valid -> 201 tanpa passwordHash
    const rReg = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        email: "Raihan@akademik.test",
        password: "PasswordKuat123",
      }),
    });
    const jReg = await rReg.json();
    check(
      rReg.status === 201 &&
        jReg.data?.email === "raihan@akademik.test" &&
        !("passwordHash" in (jReg.data ?? {})),
      "1. POST /auth/register valid -> 201 Created tanpa passwordHash",
    );

    // 2. Register duplikat email -> 409
    const rDup = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160229998",
        nama: "Duplikat",
        email: "raihan@akademik.test",
        password: "PasswordKuat123",
      }),
    });
    check(rDup.status === 409, "2. POST /auth/register email duplikat -> 409 Conflict");

    // 3. Register input tidak valid -> 400
    const rBad = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "12",
        nama: "",
        email: "bukan-email",
        password: "123",
        role: "admin",
      }),
    });
    check(rBad.status === 400, "3. POST /auth/register input invalid / pilih role -> 400 Bad Request");

    // 4. Login valid -> 200 tanpa passwordHash
    const rLogin = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "raihan@akademik.test",
        password: "PasswordKuat123",
      }),
    });
    const jLogin = await rLogin.json();
    check(
      rLogin.status === 200 &&
        jLogin.data?.nim === "240160221036" &&
        !("passwordHash" in (jLogin.data ?? {})),
      "4. POST /auth/login kredensial valid -> 200 OK",
    );

    // 5. Login password salah -> 401
    const rWrongPass = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "raihan@akademik.test",
        password: "PasswordSalah",
      }),
    });
    const jWrongPass = await rWrongPass.json();
    check(rWrongPass.status === 401, "5. POST /auth/login password salah -> 401 Unauthorized");

    // 6. Login email tidak terdaftar -> 401 dengan pesan identik
    const rUnknownEmail = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "tidakada@akademik.test",
        password: "PasswordKuat123",
      }),
    });
    const jUnknownEmail = await rUnknownEmail.json();
    check(
      rUnknownEmail.status === 401 && jUnknownEmail.message === jWrongPass.message,
      "6. POST /auth/login email tidak ada -> 401 pesan umum identik",
    );

    // 7. Pastikan hash tersimpan di DB menggunakan scrypt$ bukan plaintext
    const stored = await prisma.pengguna.findUnique({ where: { email: "raihan@akademik.test" } });
    assert.ok(stored);
    check(
      stored.passwordHash.startsWith("scrypt$") && stored.passwordHash !== "PasswordKuat123",
      "7. Password tersimpan di database dalam format scrypt$salt$key (bukan plaintext)",
    );

    // 8. CRUD Mahasiswa tetap berjalan
    const rMhs = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    check(rMhs.status === 201, "8. POST /mahasiswa terintegrasi tetap berjalan -> 201 Created");

    console.log(`\nHASIL PERTEMUAN 9: ${passed} PASS, ${failed} FAIL`);
  } finally {
    await prisma.pengguna.deleteMany({
      where: { email: { in: ["raihan@akademik.test", "dupnim@akademik.test"] } },
    });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });
    await prisma.$disconnect();
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

