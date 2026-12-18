import process from "node:process";

const alamatDasar = process.argv[2] ?? "http://localhost:3016";

type Butir = {
  nama: string;
  lulus: boolean;
  keterangan: string;
};

const ambil = async (path: string, init?: RequestInit): Promise<Response> =>
  fetch(`${alamatDasar}${path}`, { ...init, signal: AbortSignal.timeout(5_000) });

const bacaObjek = async (response: Response): Promise<Record<string, unknown>> => {
  const data: unknown = await response.json();
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Body bukan objek JSON");
  }
  return data as Record<string, unknown>;
};

const periksa = async (nama: string, langkah: () => Promise<string>): Promise<Butir> => {
  try {
    const keterangan = await langkah();
    return { nama, lulus: true, keterangan };
  } catch (galat) {
    const pesan = galat instanceof Error ? galat.message : "kegagalan tidak dikenal";
    return { nama, lulus: false, keterangan: pesan };
  }
};

const butir: Butir[] = [];

butir.push(
  await periksa("GET /health", async () => {
    const response = await ambil("/health");
    const body = await bacaObjek(response);
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    if (body.success !== true) throw new Error("properti success bukan true");
    return "status 200 dan success true";
  }),
);

butir.push(
  await periksa("GET /ready", async () => {
    const response = await ambil("/ready");
    const body = await bacaObjek(response);
    const data = body.data;
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    if (typeof data !== "object" || data === null) throw new Error("data kesiapan tidak ada");
    return "instance dan database menyatakan siap menerima trafik";
  }),
);

butir.push(
  await periksa("GET /openapi.json", async () => {
    const response = await ambil("/openapi.json");
    const body = await bacaObjek(response);
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    if (body.openapi !== "3.1.0") throw new Error("versi openapi bukan 3.1.0");
    return "kontrak OpenAPI 3.1 tersedia";
  }),
);

butir.push(
  await periksa("GET /api/mahasiswa (unauth)", async () => {
    const response = await ambil("/api/mahasiswa");
    const body = await bacaObjek(response);
    if (response.status !== 401) throw new Error(`status ${response.status}, seharusnya 401`);
    if (body.code !== "UNAUTHORIZED") throw new Error(`code ${String(body.code)}, seharusnya UNAUTHORIZED`);
    return "endpoint terlindungi menolak akses tanpa token dengan 401 UNAUTHORIZED";
  }),
);

butir.push(
  await periksa("GET /tidak-ada", async () => {
    const response = await ambil("/tidak-ada");
    const body = await bacaObjek(response);
    const header = response.headers.get("x-request-id");
    if (response.status !== 404) throw new Error(`status ${response.status}, seharusnya 404`);
    if (body.code !== "NOT_FOUND") throw new Error(`code ${String(body.code)}, seharusnya NOT_FOUND`);
    if (typeof body.requestId !== "string" || body.requestId !== header) {
      throw new Error("requestId pada body tidak sama dengan header X-Request-Id");
    }
    return "endpoint asing ditangani (404 NOT_FOUND) dan requestId konsisten";
  }),
);

for (const item of butir) {
  const tanda = item.lulus ? "LULUS" : "GAGAL";
  process.stdout.write(`${tanda.padEnd(5)} ${item.nama.padEnd(28)} ${item.keterangan}\n`);
}

const gagal = butir.filter((item) => !item.lulus).length;
process.stdout.write(`\n${butir.length - gagal} lulus, ${gagal} gagal dari ${butir.length} pemeriksaan\n`);
process.exitCode = gagal === 0 ? 0 : 1;
