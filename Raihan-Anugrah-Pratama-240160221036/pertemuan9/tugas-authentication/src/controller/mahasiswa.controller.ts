import type { Request, Response } from "express";
import * as mahasiswaService from "../service/mahasiswa.service.ts";

const sendSuccess = (
  response: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => response.status(statusCode).json({ success: true, message, data });

const sendError = (
  response: Response,
  statusCode: number,
  message: string,
  details?: unknown,
) =>
  response
    .status(statusCode)
    .json({ success: false, message, ...(details !== undefined ? { details } : {}) });

const bacaNimDariUrl = (nimRaw: string | string[] | undefined): string | null => {
  if (typeof nimRaw !== "string") return null;
  const nim = nimRaw.trim();
  if (nim.length < 4 || !/^[A-Za-z0-9-]+$/.test(nim)) return null;
  return nim;
};

export const handlerDaftarMahasiswa = async (request: Request, response: Response) => {
  const prodiRaw = request.query.prodi;
  const angkatanRaw = request.query.angkatan;
  let prodiFilter: string | undefined;
  let angkatanFilter: number | undefined;

  if (prodiRaw !== undefined) {
    if (typeof prodiRaw !== "string" || !prodiRaw.trim()) {
      return sendError(response, 400, "Query prodi harus berupa teks tidak kosong");
    }
    prodiFilter = prodiRaw.trim();
  }
  if (angkatanRaw !== undefined) {
    if (typeof angkatanRaw !== "string" || !/^\d{4}$/.test(angkatanRaw)) {
      return sendError(response, 400, "Query angkatan harus berupa 4 digit angka");
    }
    angkatanFilter = Number(angkatanRaw);
  }

  const items = await mahasiswaService.ambilDaftarMahasiswa({
    ...(prodiFilter !== undefined ? { prodi: prodiFilter } : {}),
    ...(angkatanFilter !== undefined ? { angkatan: angkatanFilter } : {}),
  });
  return sendSuccess(response, 200, "Daftar mahasiswa berhasil diambil", {
    total: items.length,
    items,
  });
};

export const handlerDetailMahasiswa = async (request: Request, response: Response) => {
  const nim = bacaNimDariUrl(request.params.nim);
  if (!nim) return sendError(response, 400, "Parameter nim tidak valid");
  const item = await mahasiswaService.ambilMahasiswaByNim(nim);
  if (!item) return sendError(response, 404, "Mahasiswa tidak ditemukan");
  return sendSuccess(response, 200, "Detail mahasiswa berhasil diambil", item);
};

export const handlerCreateMahasiswa = async (request: Request, response: Response) => {
  const body = (request.body ?? {}) as Record<string, unknown>;
  const { nim, nama, prodi, angkatan } = body;
  const errors: string[] = [];
  const tahunMaks = new Date().getFullYear() + 1;

  if (typeof nim !== "string" || nim.trim().length < 4) errors.push("Field nim wajib minimal 4 karakter");
  if (typeof nama !== "string" || !nama.trim()) errors.push("Field nama wajib diisi");
  if (typeof prodi !== "string" || !prodi.trim()) errors.push("Field prodi wajib diisi");
  if (typeof angkatan !== "number" || !Number.isInteger(angkatan) || angkatan < 2000 || angkatan > tahunMaks) {
    errors.push(`Field angkatan wajib bilangan bulat 2000–${tahunMaks}`);
  }
  if (errors.length > 0) return sendError(response, 400, "Data mahasiswa tidak valid", errors);

  const nimClean = (nim as string).trim();
  if (await mahasiswaService.ambilMahasiswaByNim(nimClean)) {
    return sendError(response, 409, "NIM mahasiswa sudah terdaftar");
  }

  const baru = await mahasiswaService.buatMahasiswa({
    nim: nimClean,
    nama: (nama as string).trim(),
    prodi: (prodi as string).trim(),
    angkatan: angkatan as number,
  });
  return sendSuccess(response, 201, "Mahasiswa berhasil ditambahkan", baru);
};

export const handlerPatchMahasiswa = async (request: Request, response: Response) => {
  const nim = bacaNimDariUrl(request.params.nim);
  if (!nim) return sendError(response, 400, "Parameter nim tidak valid");
  if (!(await mahasiswaService.ambilMahasiswaByNim(nim))) {
    return sendError(response, 404, "Mahasiswa tidak ditemukan");
  }

  const body = (request.body ?? {}) as Record<string, unknown>;
  const { nama, prodi, angkatan } = body;
  const errors: string[] = [];
  const tahunMaks = new Date().getFullYear() + 1;
  if (nama === undefined && prodi === undefined && angkatan === undefined) {
    errors.push("Minimal satu field harus diisi");
  }
  if (nama !== undefined && (typeof nama !== "string" || !nama.trim())) {
    errors.push("Field nama harus berupa teks tidak kosong");
  }
  if (prodi !== undefined && (typeof prodi !== "string" || !prodi.trim())) {
    errors.push("Field prodi harus berupa teks tidak kosong");
  }
  if (
    angkatan !== undefined &&
    (typeof angkatan !== "number" || !Number.isInteger(angkatan) || angkatan < 2000 || angkatan > tahunMaks)
  ) {
    errors.push(`Field angkatan wajib bilangan bulat 2000–${tahunMaks}`);
  }
  if (errors.length > 0) return sendError(response, 400, "Data perubahan tidak valid", errors);

  const updated = await mahasiswaService.perbaruiMahasiswaByNim(nim, {
    ...(typeof nama === "string" ? { nama: nama.trim() } : {}),
    ...(typeof prodi === "string" ? { prodi: prodi.trim() } : {}),
    ...(typeof angkatan === "number" ? { angkatan } : {}),
  });
  return sendSuccess(response, 200, "Data mahasiswa berhasil diperbarui", updated);
};

export const handlerDeleteMahasiswa = async (request: Request, response: Response) => {
  const nim = bacaNimDariUrl(request.params.nim);
  if (!nim) return sendError(response, 400, "Parameter nim tidak valid");
  if (!(await mahasiswaService.ambilMahasiswaByNim(nim))) {
    return sendError(response, 404, "Mahasiswa tidak ditemukan");
  }
  await mahasiswaService.hapusMahasiswaByNim(nim);
  return response.status(204).send();
};

