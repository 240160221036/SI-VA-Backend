import { randomBytes } from "node:crypto";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.JWT_SECRET = process.env.JWT_SECRET || randomBytes(32).toString("hex");
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_MAX = "25";
process.env.AUTH_RATE_LIMIT_MAX = "15";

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
    await prisma.pengguna.deleteMany({ where: { email: "dosen@p11.test" } });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });

    await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "DOSEN11",
        nama: "Dosen Keamanan",
        email: "dosen@p11.test",
        password: "PasswordKuat123",
      }),
    });
    await prisma.pengguna.update({ where: { email: "dosen@p11.test" }, data: { role: "dosen" } });
    const lRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "dosen@p11.test", password: "PasswordKuat123" }),
    });
    const lJson = await lRes.json();
    const token = lJson.data.token as string;

    // 1. Security headers + X-Request-Id + no X-Powered-By
    const rHealth = await fetch(`${baseUrl}/health`);
    check(
      rHealth.status === 200 &&
        rHealth.headers.get("x-content-type-options") === "nosniff" &&
        rHealth.headers.get("x-powered-by") === null &&
        Boolean(rHealth.headers.get("x-request-id")),
      "1. GET /health memiliki header keamanan Helmet & X-Request-Id tanpa X-Powered-By",
    );

    // 2. CORS whitelist (izinkan localhost:5173, tolak evil.test)
    const rCorsOk = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "http://localhost:5173" },
    });
    const rCorsBad = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "https://evil.test" },
    });
    check(
      rCorsOk.headers.get("access-control-allow-origin") === "http://localhost:5173" &&
        rCorsBad.headers.get("access-control-allow-origin") === null,
      "2. CORS selektif mengizinkan whitelist dan menyembunyikan header pada origin asing",
    );

    // 3. Body JSON rusak -> 400 tanpa stack trace
    const rBroken = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: "{broken",
    });
    const jBroken = await rBroken.json();
    check(
      rBroken.status === 400 && !JSON.stringify(jBroken).includes("SyntaxError"),
      "3. Body JSON rusak -> 400 Bad Request tanpa bocoran stack trace",
    );

    // 4. Body melebihi 100 KB -> 413
    const bigPayload = JSON.stringify({
      nim: "240160221036",
      nama: "A".repeat(120_000),
      prodi: "SI",
      angkatan: 2024,
    });
    const rBig = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: bigPayload,
    });
    check(rBig.status === 413, "4. Body > 100 KB -> 413 Payload Too Large");

    // 5. Overflow integer & nama pendek -> 400
    const rBadInput = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ nim: "240160221036", nama: "AB", prodi: "SI", angkatan: 2147483648 }),
    });
    check(rBadInput.status === 400, "5. Overflow integer & nama pendek -> 400 Bad Request");

    // 6. Query angkatan=abc -> 400 & SQLi payload tetap aman
    const rBadQuery = await fetch(`${baseUrl}/api/mahasiswa?angkatan=abc`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const rSqli = await fetch(
      `${baseUrl}/api/mahasiswa?prodi=${encodeURIComponent("' OR '1'='1")}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const jSqli = await rSqli.json();
    check(
      rBadQuery.status === 400 && rSqli.status === 200 && jSqli.data?.total === 0,
      "6. Validasi query angkatan=abc (400) & parameterized query tahan payload SQLi",
    );

    // 7. Rate limiter mengembalikan 429 saat melebihi limit
    let hit429 = false;
    for (let i = 0; i < 30; i++) {
      const r = await fetch(`${baseUrl}/health`);
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    check(hit429, "7. Rate limiting menolak request berlebih dengan 429 Too Many Requests");

    console.log(`\nHASIL PERTEMUAN 11: ${passed} PASS, ${failed} FAIL`);
  } finally {
    await prisma.pengguna.deleteMany({ where: { email: "dosen@p11.test" } });
    await prisma.mahasiswa.deleteMany({ where: { nim: "240160221036" } });
    await prisma.$disconnect();
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();

