import { validationError } from "../errors/app-error.ts";

export type MahasiswaValid = { nim: string; nama: string; prodi: string; angkatan: number };
export type FilterValid = { prodi?: string; angkatan?: number };

export const validasiDataMahasiswa = (body: unknown): MahasiswaValid => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  const rec = body as Record<string, unknown>;
  const errors: string[] = [];
  const nim = typeof rec.nim === "string" ? rec.nim.trim() : "";
  const nama = typeof rec.nama === "string" ? rec.nama.trim() : "";
  const prodi = typeof rec.prodi === "string" ? rec.prodi.trim() : "";
  const angkatan = rec.angkatan;

  if (nim.length < 4 || nim.length > 20 || !/^[A-Za-z0-9-]+$/.test(nim)) {
    errors.push("nim wajib 4–20 karakter alfanumerik");
  }
  if (nama.length < 1 || nama.length > 100) errors.push("nama wajib 1–100 karakter");
  if (prodi.length < 2 || prodi.length > 80) errors.push("prodi wajib 2–80 karakter");
  if (typeof angkatan !== "number" || !Number.isSafeInteger(angkatan) || angkatan < 2000 || angkatan > 2100) {
    errors.push("angkatan wajib bilangan bulat 2000–2100");
  }
  if (errors.length > 0) throw validationError(errors, "Data mahasiswa tidak valid");
  return { nim, nama, prodi, angkatan: angkatan as number };
};

export const validasiFilter = (query: Record<string, unknown>): FilterValid => {
  const filter: FilterValid = {};
  const errors: string[] = [];
  if (query.prodi !== undefined) {
    if (typeof query.prodi !== "string" || !query.prodi.trim()) errors.push("prodi harus teks tidak kosong");
    else filter.prodi = query.prodi.trim();
  }
  if (query.angkatan !== undefined) {
    if (typeof query.angkatan !== "string" || !/^\d{4}$/.test(query.angkatan)) {
      errors.push("angkatan harus berupa 4 digit angka");
    } else {
      const thn = Number(query.angkatan);
      if (thn < 2000 || thn > 2100) errors.push("angkatan harus antara 2000–2100");
      else filter.angkatan = thn;
    }
  }
  if (errors.length > 0) throw validationError(errors, "Parameter filter tidak valid");
  return filter;
};

export const validasiNimParam = (raw: unknown): string => {
  if (typeof raw !== "string" || !/^[A-Za-z0-9-]{4,20}$/.test(raw.trim())) {
    throw validationError(["Parameter nim tidak valid"]);
  }
  return raw.trim();
};

