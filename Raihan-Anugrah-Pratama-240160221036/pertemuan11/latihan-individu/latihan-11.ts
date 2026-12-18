/**
 * Pertemuan 11 — Latihan Individu: Rate Limit Ketat POST, Validasi Panjang Nama, CORS Whitelist, & Anti-SQLi
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

export const cekCorsOrigin = (
  origin: string | undefined,
  allowedOrigins: string[],
): string | null => {
  if (!origin) return null;
  return allowedOrigins.includes(origin) ? origin : null;
};

export const validasiMahasiswaKetat = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nim, nama, prodi, angkatan } = body;

  if (typeof nim !== "string" || !/^\d{8,15}$/.test(nim.trim())) {
    errors.push("nim harus berupa 8–15 digit angka");
  }
  // Validasi panjang minimal nama (>= 3 karakter) & maksimal 100 karakter
  if (typeof nama !== "string" || nama.trim().length < 3 || nama.trim().length > 100) {
    errors.push("nama wajib berupa teks 3–100 karakter");
  }
  if (typeof prodi !== "string" || prodi.trim().length < 2 || prodi.trim().length > 80) {
    errors.push("prodi wajib berupa teks 2–80 karakter");
  }
  if (
    typeof angkatan !== "number" ||
    !Number.isSafeInteger(angkatan) ||
    angkatan < 2000 ||
    angkatan > 2100
  ) {
    errors.push("angkatan harus bilangan bulat aman antara 2000–2100");
  }

  return errors;
};

export class RateLimiterSederhana {
  private hits = new Map<string, { count: number; resetAt: number }>();
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  periksa(ip: string, now = Date.now()): { diizinkan: boolean; status: number } {
    const rec = this.hits.get(ip);
    if (!rec || now >= rec.resetAt) {
      this.hits.set(ip, { count: 1, resetAt: now + this.windowMs });
      return { diizinkan: true, status: 200 };
    }
    if (rec.count >= this.limit) {
      return { diizinkan: false, status: 429 };
    }
    rec.count += 1;
    return { diizinkan: true, status: 200 };
  }
}

export const cariDenganParameterized = (
  dataset: Array<{ nim: string; nama: string }>,
  queryNama: string,
) => {
  // Pencarian literal terparameterisasi: payload "' OR '1'='1" tidak dieksekusi sebagai logika
  const q = queryNama.trim().toLowerCase();
  return dataset.filter((item) => item.nama.toLowerCase().includes(q));
};

