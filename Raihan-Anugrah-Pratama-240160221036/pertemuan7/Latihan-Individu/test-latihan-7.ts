/**
 * Test Suite Latihan Individu Pertemuan 7
 * Memverifikasi TODO 1, TODO 2, TODO 3, dan TODO 4
 */

import { app } from "./latihan.ts";
import type { Server } from "node:http";

const TEST_PORT = 3107;
let server: Server;
const BASE_URL = `http://localhost:${TEST_PORT}`;

async function runTests() {
  console.log("=== MEMULAI TEST LATIHAN INDIVIDU PERTEMUAN 7 ===");
  server = app.listen(TEST_PORT);

  let passed = 0;
  let failed = 0;

  const assert = (condition: boolean, testName: string) => {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  };

  try {
    // 1. Test Root Endpoint
    const resRoot = await fetch(`${BASE_URL}/`);
    const jsonRoot = await resRoot.json();
    assert(resRoot.status === 200 && jsonRoot.success === true, "1. GET / mengembalikan 200 OK");

    // 2. Test TODO 3: POST /pengguna dengan input tidak valid (400)
    const resInvalid = await fetch(`${BASE_URL}/pengguna`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nim: "", nama: "", email: "invalid-email" }),
    });
    const jsonInvalid = await resInvalid.json();
    assert(
      resInvalid.status === 400 && jsonInvalid.success === false,
      "2. POST /pengguna data tidak valid mengembalikan 400 Bad Request (TODO 3)",
    );

    // 3. Test TODO 3 & TODO 2: POST /pengguna dengan data valid (201)
    const testNim = "240160221036";
    const resCreate = await fetch(`${BASE_URL}/pengguna`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: testNim,
        nama: "Raihan Anugrah Pratama",
        email: "raihan.pratama@unsub.ac.id",
        role: "mahasiswa",
      }),
    });
    const jsonCreate = await resCreate.json();
    assert(
      resCreate.status === 201 && jsonCreate.success === true && jsonCreate.data.nim === testNim,
      "3. POST /pengguna data valid mengembalikan 201 Created (TODO 2 & 3)",
    );

    // 4. Test TODO 1: GET /pengguna (200)
    const resGetAll = await fetch(`${BASE_URL}/pengguna`);
    const jsonGetAll = await resGetAll.json();
    assert(
      resGetAll.status === 200 && Array.isArray(jsonGetAll.data) && jsonGetAll.data.length >= 1,
      "4. GET /pengguna mengembalikan seluruh daftar pengguna 200 OK (TODO 1)",
    );

    // 5. Test TODO 1: GET /pengguna?nim=... (200 dengan filter)
    const resFilter = await fetch(`${BASE_URL}/pengguna?nim=${testNim}`);
    const jsonFilter = await resFilter.json();
    assert(
      resFilter.status === 200 &&
        jsonFilter.data.length === 1 &&
        jsonFilter.data[0].nim === testNim,
      "5. GET /pengguna?nim=... mengembalikan hasil filter sesuai NIM 200 OK (TODO 1)",
    );

    // 6. Test TODO 4: DELETE /pengguna/:nim pengguna ada (204)
    const resDelete = await fetch(`${BASE_URL}/pengguna/${testNim}`, {
      method: "DELETE",
    });
    assert(
      resDelete.status === 204,
      "6. DELETE /pengguna/:nim yang terdaftar mengembalikan 204 No Content (TODO 4)",
    );

    // 7. Test TODO 4: DELETE /pengguna/:nim yang tidak ada (404)
    const resDelete404 = await fetch(`${BASE_URL}/pengguna/999999999999`, {
      method: "DELETE",
    });
    const jsonDelete404 = await resDelete404.json();
    assert(
      resDelete404.status === 404 && jsonDelete404.success === false,
      "7. DELETE /pengguna/:nim yang tidak ditemukan mengembalikan 404 Not Found (TODO 4)",
    );

    console.log(`\nHASIL AKHIR: ${passed} PASS, ${failed} FAIL`);
  } catch (err) {
    console.error("Terjadi kesalahan eksekusi test:", err);
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

