import type { Request, Response } from "express";
import * as mahasiswaService from "../service/mahasiswa.service.ts";

const sendSuccess = (
  response: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (
  response: Response,
  statusCode: number,
  message: string,
  details?: unknown,
) => {
  return response
    .status(statusCode)
    .json({ success: false, message, ...(details !== undefined ? { details } : {}) });
};

const bacaNimDariUrl = (nimRaw: string | string[] | undefined): string | null => {
  if (typeof nimRaw !== "string") return null;
  const nim = nimRaw.trim();
  if (nim.length < 4 || !/^[A-Za-z0-9-]+$/.test(nim)) return null;
  return nim;
};

const validasiCreate = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nim, nama, prodi, angkatan } = body;
  const tahunMaks = new Date().getFullYear() + 1;

  if (typeof nim !== "string" || nim.trim() === "") {
    errors.push("Field nim wajib diisi dan berupa string");
  } else if (nim.trim().length < 4) {
    errors.push("Field nim minimal 4 karakter");
  }

  if (typeof nama !== "string" || nama.trim() === "") {
    errors.push("Field nama wajib diisi dan berupa string");
  }

  if (typeof prodi !== "string" || prodi.trim() === "") {
    errors.push("Field prodi wajib diisi dan berupa string");
  }

  if (typeof angkatan !== "number" || !Number.isInteger(angkatan)) {
    errors.push("Field angkatan wajib berupa bilangan bulat");
  } else if (angkatan < 2000 || angkatan > tahunMaks) {
    errors.push(`Field angkatan harus berada pada rentang 2000–${tahunMaks}`);
  }

  return errors;
};

const validasiPatch = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nama, prodi, angkatan } = body;
  const tahunMaks = new Date().getFullYear() + 1;

  if (
    nama === undefined &&
    prodi === undefined &&
    angkatan === undefined
  ) {
    errors.push("Minimal satu field (nama, prodi, atau angkatan) harus diisi");
    return errors;
  }

  if (nama !== undefined && (typeof nama !== "string" || nama.trim() === "")) {
    errors.push("Field nama, bila dikirim, wajib berupa string tidak kosong");
  }

  if (prodi !== undefined && (typeof prodi !== "string" || prodi.trim() === "")) {
    errors.push("Field prodi, bila dikirim, wajib berupa string tidak kosong");
  }

  if (angkatan !== undefined) {
    if (typeof angkatan !== "number" || !Number.isInteger(angkatan)) {
      errors.push("Field angkatan, bila dikirim, wajib berupa bilangan bulat");
    } else if (angkatan < 2000 || angkatan > tahunMaks) {
      errors.push(`Field angkatan harus berada pada rentang 2000–${tahunMaks}`);
    }
  }

  return errors;
};

const susunDataPatch = (body: Record<string, unknown>) => {
  const { nim, nama, prodi, angkatan } = body;
  const data: {
    nim?: string;
    nama?: string;
    prodi?: string;
    angkatan?: number;
  } = {};

  if (typeof nim === "string") data.nim = nim.trim();
  if (typeof nama === "string") data.nama = nama.trim();
  if (typeof prodi === "string") data.prodi = prodi.trim();
  if (typeof angkatan === "number") data.angkatan = angkatan;

  return data;
};

export const handlerDaftarMahasiswa = async (
  request: Request,
  response: Response,
) => {
  const prodiRaw = request.query.prodi;
  const angkatanRaw = request.query.angkatan;

  let prodiFilter: string | undefined;
  let angkatanFilter: number | undefined;
  const errors: string[] = [];

  if (prodiRaw !== undefined) {
    if (typeof prodiRaw !== "string" || prodiRaw.trim() === "") {
      errors.push("Query prodi harus berupa teks yang tidak kosong");
    } else {
      prodiFilter = prodiRaw.trim();
    }
  }

  if (angkatanRaw !== undefined) {
    if (typeof angkatanRaw !== "string" || !/^\d{4}$/.test(angkatanRaw)) {
      errors.push("Query angkatan harus berupa 4 digit angka tahun");
    } else {
      angkatanFilter = Number(angkatanRaw);
    }
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Parameter filter tidak valid", errors);
  }

  const data = await mahasiswaService.ambilDaftarMahasiswa({
    ...(prodiFilter !== undefined ? { prodi: prodiFilter } : {}),
    ...(angkatanFilter !== undefined ? { angkatan: angkatanFilter } : {}),
  });

  return sendSuccess(response, 200, "Daftar mahasiswa berhasil diambil", {
    total: data.length,
    items: data,
  });
};

export const handlerDetailMahasiswa = async (
  request: Request,
  response: Response,
) => {
  const nim = bacaNimDariUrl(request.params.nim);
  if (nim === null) {
    return sendError(response, 400, "Parameter nim tidak valid");
  }

  const item = await mahasiswaService.ambilMahasiswaByNim(nim);
  if (!item) {
    return sendError(response, 404, "Mahasiswa tidak ditemukan");
  }

  return sendSuccess(response, 200, "Detail mahasiswa berhasil diambil", item);
};

export const handlerCreateMahasiswa = async (
  request: Request,
  response: Response,
) => {
  const body = (request.body ?? {}) as Record<string, unknown>;
  const errors = validasiCreate(body);
  if (errors.length > 0) {
    return sendError(response, 400, "Data mahasiswa tidak valid", errors);
  }

  const data = susunDataPatch(body);
  if (!data.nim || !data.nama || !data.prodi || data.angkatan === undefined) {
    return sendError(response, 400, "Data mahasiswa tidak lengkap", [
      "Field nim, nama, prodi, dan angkatan wajib terisi",
    ]);
  }

  const ada = await mahasiswaService.ambilMahasiswaByNim(data.nim);
  if (ada) {
    return sendError(response, 409, "NIM mahasiswa sudah terdaftar");
  }

  const baru = await mahasiswaService.buatMahasiswa({
    nim: data.nim,
    nama: data.nama,
    prodi: data.prodi,
    angkatan: data.angkatan,
  });

  return sendSuccess(response, 201, "Mahasiswa berhasil ditambahkan", baru);
};

export const handlerPatchMahasiswa = async (
  request: Request,
  response: Response,
) => {
  const nim = bacaNimDariUrl(request.params.nim);
  if (nim === null) {
    return sendError(response, 400, "Parameter nim tidak valid");
  }

  const ada = await mahasiswaService.ambilMahasiswaByNim(nim);
  if (!ada) {
    return sendError(response, 404, "Mahasiswa tidak ditemukan");
  }

  const body = (request.body ?? {}) as Record<string, unknown>;
  const errors = validasiPatch(body);
  if (errors.length > 0) {
    return sendError(response, 400, "Data perubahan tidak valid", errors);
  }

  const payload = susunDataPatch(body);
  const diperbarui = await mahasiswaService.perbaruiMahasiswaByNim(nim, {
    ...(payload.nama !== undefined ? { nama: payload.nama } : {}),
    ...(payload.prodi !== undefined ? { prodi: payload.prodi } : {}),
    ...(payload.angkatan !== undefined ? { angkatan: payload.angkatan } : {}),
  });

  return sendSuccess(response, 200, "Data mahasiswa berhasil diperbarui", diperbarui);
};

export const handlerDeleteMahasiswa = async (
  request: Request,
  response: Response,
) => {
  const nim = bacaNimDariUrl(request.params.nim);
  if (nim === null) {
    return sendError(response, 400, "Parameter nim tidak valid");
  }

  const ada = await mahasiswaService.ambilMahasiswaByNim(nim);
  if (!ada) {
    return sendError(response, 404, "Mahasiswa tidak ditemukan");
  }

  await mahasiswaService.hapusMahasiswaByNim(nim);
  return response.status(204).send();
};

