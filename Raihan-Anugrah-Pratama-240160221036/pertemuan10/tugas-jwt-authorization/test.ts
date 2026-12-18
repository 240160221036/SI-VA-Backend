import { randomBytes } from "node:crypto";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.JWT_SECRET =
  process.env.JWT_SECRET || randomBytes(32).toString("hex");
process.env.JWT_EXPIRES_IN = "15m";

const { app, prisma } = await import("./app.ts");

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
      where: {
        email: {
          in: ["mhs@p10.test", "dosen@p10.test", "staf@p10.test"],
        },
      },
    });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });

    // Setup 3 akun: mahasiswa (default), dosen, staf
    await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        email: "mhs@p10.test",
        password: "PasswordKuat123",
      }),
    });
    await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "DOSEN001",
        nama: "Dosen Pengampu",
        email: "dosen@p10.test",
        password: "PasswordKuat123",
      }),
    });
    await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "STAF001",
        nama: "Staf Akademik",
        email: "staf@p10.test",
        password: "PasswordKuat123",
      }),
    });

    // Provisioning role terpercaya di DB (bukan lewat endpoint publik)
    await prisma.pengguna.update({
      where: { email: "dosen@p10.test" },
      data: { role: "dosen" },
    });
    await prisma.pengguna.update({
      where: { email: "staf@p10.test" },
      data: { role: "staf" },
    });

    const login = async (email: string) => {
      const r = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "PasswordKuat123" }),
      });
      return { status: r.status, json: await r.json() };
    };

    const lMhs = await login("mhs@p10.test");
    const lDosen = await login("dosen@p10.test");
    const lStaf = await login("staf@p10.test");

    const tokMhs = lMhs.json.data?.token as string;
    const tokDosen = lDosen.json.data?.token as string;
    const tokStaf = lStaf.json.data?.token as string;

    check(lMhs.status === 200 && Boolean(tokMhs), "1. POST /auth/login mengembalikan JWT token");

    // 2. Tanpa token -> 401
    const rNoTok = await fetch(`${baseUrl}/protected/me`);
    check(rNoTok.status === 401, "2. GET /protected/me tanpa token -> 401 Unauthorized");

    // 3. Token dirusak 1 karakter -> 401
    const badTok = tokMhs.slice(0, -1) + (tokMhs.endsWith("x") ? "y" : "x");
    const rTampered = await fetch(`${baseUrl}/protected/me`, {
      headers: { Authorization: `Bearer ${badTok}` },
    });
    check(rTampered.status === 401, "3. GET /protected/me token rusak -> 401 Unauthorized");

    // 4. Token valid /protected/me -> 200
    const rMe = await fetch(`${baseUrl}/protected/me`, {
      headers: { Authorization: `Bearer ${tokMhs}` },
    });
    check(rMe.status === 200, "4. GET /protected/me token valid -> 200 OK");

    // 5. Role mahasiswa akses /protected/pengguna (khusus dosen/admin) -> 403
    const rMhsForbidden = await fetch(`${baseUrl}/protected/pengguna`, {
      headers: { Authorization: `Bearer ${tokMhs}` },
    });
    check(rMhsForbidden.status === 403, "5. GET /protected/pengguna role mahasiswa -> 403 Forbidden");

    // 6. Role dosen akses /protected/pengguna -> 200
    const rDosenOk = await fetch(`${baseUrl}/protected/pengguna`, {
      headers: { Authorization: `Bearer ${tokDosen}` },
    });
    check(rDosenOk.status === 200, "6. GET /protected/pengguna role dosen -> 200 OK");

    // 7. Role staf akses /protected/staf -> 200, mahasiswa -> 403
    const rStafOk = await fetch(`${baseUrl}/protected/staf`, {
      headers: { Authorization: `Bearer ${tokStaf}` },
    });
    const rStafForb = await fetch(`${baseUrl}/protected/staf`, {
      headers: { Authorization: `Bearer ${tokMhs}` },
    });
    check(
      rStafOk.status === 200 && rStafForb.status === 403,
      "7. GET /protected/staf (staf=200, mahasiswa=403)",
    );

    // 8. RBAC pada /mahasiswa: mahasiswa boleh GET (200), ditolak POST (403); dosen boleh POST (201); staf boleh DELETE (204)
    const rMhsCreateForb = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokMhs}`,
      },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    check(rMhsCreateForb.status === 403, "8. POST /mahasiswa oleh role mahasiswa -> 403 Forbidden");

    const rDosenCreate = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokDosen}`,
      },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    check(rDosenCreate.status === 201, "9. POST /mahasiswa oleh role dosen -> 201 Created");

    const rMhsRead = await fetch(`${baseUrl}/mahasiswa`, {
      headers: { Authorization: `Bearer ${tokMhs}` },
    });
    check(rMhsRead.status === 200, "10. GET /mahasiswa oleh role mahasiswa -> 200 OK");

    const rStafDel = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokStaf}` },
    });
    check(rStafDel.status === 204, "11. DELETE /mahasiswa/:nim oleh role staf -> 204 No Content");

    console.log(`\nHASIL PERTEMUAN 10: ${passed} PASS, ${failed} FAIL`);
  } finally {
    await prisma.pengguna.deleteMany({
      where: { email: { in: ["mhs@p10.test", "dosen@p10.test", "staf@p10.test"] } },
    });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });
    await prisma.$disconnect();
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

