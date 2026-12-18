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

    // 1. GET seluruh data (awal)
    const r1 = await fetch(`${baseUrl}/mahasiswa`);
    const j1 = await r1.json();
    check(r1.status === 200 && j1.success === true, "1. GET /mahasiswa -> 200 OK");

    // 2. POST data valid
    const r2 = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan Anugrah Pratama",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    const j2 = await r2.json();
    check(
      r2.status === 201 && j2.success === true && j2.data.nim === "240160221036",
      "2. POST /mahasiswa valid -> 201 Created",
    );

    // 3. GET berdasarkan NIM
    const r3 = await fetch(`${baseUrl}/mahasiswa/240160221036`);
    const j3 = await r3.json();
    check(
      r3.status === 200 && j3.data.nama === "Raihan Anugrah Pratama",
      "3. GET /mahasiswa/:nim -> 200 OK",
    );

    // 4. POST field wajib kosong -> 400
    const r4 = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nim: "", nama: "", prodi: "", angkatan: 2024 }),
    });
    const j4 = await r4.json();
    check(
      r4.status === 400 && Array.isArray(j4.details) && j4.details.length >= 3,
      "4. POST /mahasiswa field kosong -> 400 Bad Request",
    );

    // 5. POST tipe data salah -> 400
    const r5 = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: 12345,
        nama: "Uji",
        prodi: "SI",
        angkatan: "2024",
      }),
    });
    check(r5.status === 400, "5. POST /mahasiswa tipe salah -> 400 Bad Request");

    // 6. POST NIM duplikat -> 409
    const r6 = await fetch(`${baseUrl}/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221036",
        nama: "Raihan",
        prodi: "SI",
        angkatan: 2024,
      }),
    });
    check(r6.status === 409, "6. POST /mahasiswa duplikat -> 409 Conflict");

    // 7. PATCH data valid -> 200
    const r7 = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prodi: "Sistem Informasi (SI-VA)" }),
    });
    const j7 = await r7.json();
    check(
      r7.status === 200 && j7.data.prodi === "Sistem Informasi (SI-VA)",
      "7. PATCH /mahasiswa/:nim valid -> 200 OK",
    );

    // 8. PATCH data tidak valid -> 400
    const r8 = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ angkatan: 1990 }),
    });
    check(r8.status === 400, "8. PATCH /mahasiswa/:nim tidak valid -> 400 Bad Request");

    // 9. PATCH data tidak ditemukan -> 404
    const r9 = await fetch(`${baseUrl}/mahasiswa/999999999999`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: "Tidak Ada" }),
    });
    check(r9.status === 404, "9. PATCH /mahasiswa/:nim tidak ditemukan -> 404 Not Found");

    // 10. DELETE data tersedia -> 204
    const r10 = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "DELETE",
    });
    check(r10.status === 204, "10. DELETE /mahasiswa/:nim tersedia -> 204 No Content");

    // 11. DELETE data tidak ditemukan -> 404
    const r11 = await fetch(`${baseUrl}/mahasiswa/240160221036`, {
      method: "DELETE",
    });
    check(r11.status === 404, "11. DELETE /mahasiswa/:nim tidak ada -> 404 Not Found");

    // 12. Endpoint tidak dikenal -> 404
    const r12 = await fetch(`${baseUrl}/endpoint-asing`);
    check(r12.status === 404, "12. GET /endpoint-asing -> 404 Not Found");

    console.log(`\nHASIL TUGAS 5: ${passed} PASS, ${failed} FAIL`);
  } finally {
    await prisma.$disconnect();
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

