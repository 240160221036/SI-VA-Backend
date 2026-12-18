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
  const record = body as Record<string, unknown>;
  const errors: string[] = [];

  const nim = typeof record.nim === "string" ? record.nim.trim() : "";
  const nama = typeof record.nama === "string" ? record.nama.trim() : "";
  const prodi = typeof record.prodi === "string" ? record.prodi.trim() : "";
  const angkatan = record.angkatan;

  if (!/^[A-Za-z0-9-]{4,20}$/.test(nim)) {
    errors.push("nim wajib berupa 4–20 karakter alfanumerik");
  }
  if (nama.length < 2 || nama.length > 100) {
    errors.push("nama wajib diisi 2–100 karakter");
  }
  if (prodi.length < 2 || prodi.length > 80) {
    errors.push("prodi wajib diisi 2–80 karakter");
  }
  if (
    typeof angkatan !== "number" ||
    !Number.isSafeInteger(angkatan) ||
    angkatan < 2000 ||
    angkatan > 2100
  ) {
    errors.push("angkatan wajib berupa bilangan bulat antara 2000–2100");
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data mahasiswa tidak valid");
  }

  return { nim, nama, prodi, angkatan: angkatan as number };
};

export const validasiPatchMahasiswa = (body: unknown): MahasiswaPatchValid => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  const record = body as Record<string, unknown>;
  const errors: string[] = [];
  const data: MahasiswaPatchValid = {};

  if (record.nama === undefined && record.prodi === undefined && record.angkatan === undefined) {
    throw validationError(["Minimal satu field (nama, prodi, atau angkatan) harus diisi"]);
  }

  if (record.nama !== undefined) {
    if (typeof record.nama !== "string" || record.nama.trim().length < 2 || record.nama.trim().length > 100) {
      errors.push("nama wajib 2–100 karakter");
    } else {
      data.nama = record.nama.trim();
    }
  }
  if (record.prodi !== undefined) {
    if (typeof record.prodi !== "string" || record.prodi.trim().length < 2 || record.prodi.trim().length > 80) {
      errors.push("prodi wajib 2–80 karakter");
    } else {
      data.prodi = record.prodi.trim();
    }
  }
  if (record.angkatan !== undefined) {
    if (
      typeof record.angkatan !== "number" ||
      !Number.isSafeInteger(record.angkatan) ||
      record.angkatan < 2000 ||
      record.angkatan > 2100
    ) {
      errors.push("angkatan wajib bilangan bulat 2000–2100");
    } else {
      data.angkatan = record.angkatan;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Data perubahan mahasiswa tidak valid");
  }
  return data;
};

export const validasiFilterMahasiswa = (query: Record<string, unknown>): FilterMahasiswaValid => {
  const filter: FilterMahasiswaValid = {};
  const errors: string[] = [];

  if (query.prodi !== undefined) {
    if (typeof query.prodi !== "string" || query.prodi.trim() === "") {
      errors.push("prodi harus berupa teks tidak kosong");
    } else {
      filter.prodi = query.prodi.trim();
    }
  }

  if (query.angkatan !== undefined) {
    if (typeof query.angkatan !== "string" || !/^\d{4}$/.test(query.angkatan)) {
      errors.push("angkatan harus berupa 4 digit bilangan bulat");
    } else {
      filter.angkatan = Number(query.angkatan);
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Parameter filter tidak valid");
  }
  return filter;
};

export const validasiNimParam = (nimRaw: unknown): string => {
  if (typeof nimRaw !== "string" || !/^[A-Za-z0-9-]{4,20}$/.test(nimRaw.trim())) {
    throw validationError(["Parameter nim tidak valid"], "Parameter nim tidak valid");
  }
  return nimRaw.trim();
};

