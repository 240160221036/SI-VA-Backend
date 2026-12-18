import { app, prisma } from "./app.ts";
import type { Server } from "node:http";
import { once } from "node:events";

async function runTests() {
  const server: Server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") {
    throw new Error("Server gagal mendapatkan port");
  }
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
    await prisma.mahasiswa.deleteMany({
      where: { nim: { in: ["240160221036", "240160221057"] } },
    });

    const rHealth = await fetch(`${baseUrl}/health`);
    check(rHealth.status === 200, "1. GET /health -> 200 OK");

    const rCreate = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    const jCreate = await rCreate.json();
    check(
      rCreate.status === 201 && jCreate.data.nim === "240160221036",
      "2. POST /mahasiswa valid -> 201 Created",
    );

    const rInvalid = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nim: "", nama: 123, prodi: "", angkatan: "2024" }),
    });
    check(rInvalid.status === 400, "3. POST /mahasiswa tidak valid -> 400 Bad Request");

    const rDup = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Duplikat",
        prodi: "SI",
        angkatan: 2024,
      }),
    });
    check(rDup.status === 409, "4. POST /mahasiswa duplikat -> 409 Conflict");

    const rList = await fetch(`${baseUrl}/mahasiswa?prodi=Sistem%20Informasi`);
    const jList = await rList.json();
    check(
      rList.status === 200 && jList.data.items.length >= 1,
      "5. GET /mahasiswa?prodi=... -> 200 OK",
    );

    const rDetail = await fetch(`${baseUrl}/mahasiswa/240160221036`);
    check(rDetail.status === 200, "6. GET /mahasiswa/:nim -> 200 OK");

    const rPatch = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: "Raihan Anugrah Pratama, S.Kom" }),
    });
    check(rPatch.status === 200, "7. PATCH /mahasiswa/:nim -> 200 OK");

    const rDelete = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "DELETE",
    });
    check(rDelete.status === 204, "8. DELETE /mahasiswa/:nim -> 204 No Content");

    const r404 = await fetch(`${baseUrl}/mahasiswa/240160221036`);
    check(r404.status === 404, "9. GET /mahasiswa/:nim terhapus -> 404 Not Found");

    const rUnknown = await fetch(`${baseUrl}/tidak-ada`);
    check(rUnknown.status === 404, "10. GET /tidak-ada -> 404 Not Found");

    console.log(`\nHASIL UTS TEST: ${passed} PASS, ${failed} FAIL`);
  } finally {
    await prisma.$disconnect();
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

