import type { Request, Response } from "express";
import * as mahasiswaService from "../service/mahasiswa.service.ts";

const sendSuccess = (res: Response, statusCode: number, message: string, data: unknown) =>
  res.status(statusCode).json({ success: true, message, data });

const sendError = (res: Response, statusCode: number, message: string, details?: unknown) =>
  res.status(statusCode).json({ success: false, message, ...(details !== undefined ? { details } : {}) });

const bacaNim = (raw: string | string[] | undefined): string | null => {
  if (typeof raw !== "string") return null;
  const nim = raw.trim();
  return nim.length >= 4 && /^[A-Za-z0-9-]+$/.test(nim) ? nim : null;
};

export const handlerDaftarMahasiswa = async (req: Request, res: Response) => {
  const prodiRaw = req.query.prodi;
  const angkatanRaw = req.query.angkatan;
  let prodi: string | undefined;
  let angkatan: number | undefined;

  if (prodiRaw !== undefined) {
    if (typeof prodiRaw !== "string" || !prodiRaw.trim()) {
      return sendError(res, 400, "Query prodi harus berupa teks tidak kosong");
    }
    prodi = prodiRaw.trim();
  }
  if (angkatanRaw !== undefined) {
    if (typeof angkatanRaw !== "string" || !/^\d{4}$/.test(angkatanRaw)) {
      return sendError(res, 400, "Query angkatan harus 4 digit angka");
    }
    angkatan = Number(angkatanRaw);
  }
  const items = await mahasiswaService.ambilDaftarMahasiswa({
    ...(prodi !== undefined ? { prodi } : {}),
    ...(angkatan !== undefined ? { angkatan } : {}),
  });
  return sendSuccess(res, 200, "Daftar mahasiswa berhasil diambil", { total: items.length, items });
};

export const handlerDetailMahasiswa = async (req: Request, res: Response) => {
  const nim = bacaNim(req.params.nim);
  if (!nim) return sendError(res, 400, "Parameter nim tidak valid");
  const item = await mahasiswaService.ambilMahasiswaByNim(nim);
  if (!item) return sendError(res, 404, "Mahasiswa tidak ditemukan");
  return sendSuccess(res, 200, "Detail mahasiswa berhasil diambil", item);
};

export const handlerCreateMahasiswa = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nim, nama, prodi, angkatan } = body;
  const errors: string[] = [];
  const tahunMaks = new Date().getFullYear() + 1;

  if (typeof nim !== "string" || nim.trim().length < 4) errors.push("Field nim minimal 4 karakter");
  if (typeof nama !== "string" || !nama.trim()) errors.push("Field nama wajib diisi");
  if (typeof prodi !== "string" || !prodi.trim()) errors.push("Field prodi wajib diisi");
  if (typeof angkatan !== "number" || !Number.isInteger(angkatan) || angkatan < 2000 || angkatan > tahunMaks) {
    errors.push(`Field angkatan wajib bilangan bulat 2000–${tahunMaks}`);
  }
  if (errors.length > 0) return sendError(res, 400, "Data mahasiswa tidak valid", errors);

  const nimClean = (nim as string).trim();
  if (await mahasiswaService.ambilMahasiswaByNim(nimClean)) {
    return sendError(res, 409, "NIM mahasiswa sudah terdaftar");
  }
  const baru = await mahasiswaService.buatMahasiswa({
    nim: nimClean,
    nama: (nama as string).trim(),
    prodi: (prodi as string).trim(),
    angkatan: angkatan as number,
  });
  return sendSuccess(res, 201, "Mahasiswa berhasil ditambahkan", baru);
};

export const handlerPatchMahasiswa = async (req: Request, res: Response) => {
  const nim = bacaNim(req.params.nim);
  if (!nim) return sendError(res, 400, "Parameter nim tidak valid");
  if (!(await mahasiswaService.ambilMahasiswaByNim(nim))) {
    return sendError(res, 404, "Mahasiswa tidak ditemukan");
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nama, prodi, angkatan } = body;
  const errors: string[] = [];
  const tahunMaks = new Date().getFullYear() + 1;
  if (nama === undefined && prodi === undefined && angkatan === undefined) {
    errors.push("Minimal satu field harus diisi");
  }
  if (nama !== undefined && (typeof nama !== "string" || !nama.trim())) errors.push("Field nama tidak valid");
  if (prodi !== undefined && (typeof prodi !== "string" || !prodi.trim())) errors.push("Field prodi tidak valid");
  if (
    angkatan !== undefined &&
    (typeof angkatan !== "number" || !Number.isInteger(angkatan) || angkatan < 2000 || angkatan > tahunMaks)
  ) {
    errors.push(`Field angkatan wajib bilangan bulat 2000–${tahunMaks}`);
  }
  if (errors.length > 0) return sendError(res, 400, "Data perubahan tidak valid", errors);

  const updated = await mahasiswaService.perbaruiMahasiswaByNim(nim, {
    ...(typeof nama === "string" ? { nama: nama.trim() } : {}),
    ...(typeof prodi === "string" ? { prodi: prodi.trim() } : {}),
    ...(typeof angkatan === "number" ? { angkatan } : {}),
  });
  return sendSuccess(res, 200, "Data mahasiswa berhasil diperbarui", updated);
};

export const handlerDeleteMahasiswa = async (req: Request, res: Response) => {
  const nim = bacaNim(req.params.nim);
  if (!nim) return sendError(res, 400, "Parameter nim tidak valid");
  if (!(await mahasiswaService.ambilMahasiswaByNim(nim))) {
    return sendError(res, 404, "Mahasiswa tidak ditemukan");
  }
  await mahasiswaService.hapusMahasiswaByNim(nim);
  return res.status(204).send();
};

