import { validationError } from "../errors/app-error.ts";

export type MahasiswaValid = {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: number;
};

export type MahasiswaPatchValid = {
  nama?: string;
  prodi?: string;
  angkatan?: number;
};

export type FilterMahasiswaValid = {
  prodi?: string;
  angkatan?: number;
};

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

  if (!/^[A-Za-z0-9-]{4,20}$/.test(nim)) {
    errors.push("nim wajib 4–20 karakter alfanumerik");
  }
  if (nama.length < 2 || nama.length > 100) errors.push("nama wajib 2–100 karakter");
  if (prodi.length < 2 || prodi.length > 80) errors.push("prodi wajib 2–80 karakter");
  if (
    typeof angkatan !== "number" ||
    !Number.isSafeInteger(angkatan) ||
    angkatan < 2000 ||
    angkatan > 2100
  ) {
    errors.push("angkatan wajib bilangan bulat antara 2000–2100");
  }

  if (errors.length > 0) throw validationError(errors, "Data mahasiswa tidak valid");
  return { nim, nama, prodi, angkatan: angkatan as number };
};

export const validasiPatchMahasiswa = (body: unknown): MahasiswaPatchValid => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  const rec = body as Record<string, unknown>;
  const errors: string[] = [];
  const data: MahasiswaPatchValid = {};

  if (rec.nama === undefined && rec.prodi === undefined && rec.angkatan === undefined) {
    throw validationError(["Minimal satu field (nama, prodi, atau angkatan) harus diisi"]);
  }
  if (rec.nama !== undefined) {
    if (typeof rec.nama !== "string" || rec.nama.trim().length < 2 || rec.nama.trim().length > 100) {
      errors.push("nama wajib 2–100 karakter");
    } else {
      data.nama = rec.nama.trim();
    }
  }
  if (rec.prodi !== undefined) {
    if (typeof rec.prodi !== "string" || rec.prodi.trim().length < 2 || rec.prodi.trim().length > 80) {
      errors.push("prodi wajib 2–80 karakter");
    } else {
      data.prodi = rec.prodi.trim();
    }
  }
  if (rec.angkatan !== undefined) {
    if (
      typeof rec.angkatan !== "number" ||
      !Number.isSafeInteger(rec.angkatan) ||
      rec.angkatan < 2000 ||
      rec.angkatan > 2100
    ) {
      errors.push("angkatan wajib bilangan bulat 2000–2100");
    } else {
      data.angkatan = rec.angkatan;
    }
  }
  if (errors.length > 0) throw validationError(errors, "Data perubahan tidak valid");
  return data;
};

export const validasiFilterMahasiswa = (query: Record<string, unknown>): FilterMahasiswaValid => {
  const filter: FilterMahasiswaValid = {};
  const errors: string[] = [];

  if (query.prodi !== undefined) {
    if (typeof query.prodi !== "string" || !query.prodi.trim()) {
      errors.push("prodi harus teks tidak kosong");
    } else {
      filter.prodi = query.prodi.trim();
    }
  }
  if (query.angkatan !== undefined) {
    if (typeof query.angkatan !== "string" || !/^\d{4}$/.test(query.angkatan)) {
      errors.push("angkatan harus 4 digit bilangan bulat");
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
    throw validationError(["Parameter nim tidak valid"], "Parameter nim tidak valid");
  }
  return raw.trim();
};

