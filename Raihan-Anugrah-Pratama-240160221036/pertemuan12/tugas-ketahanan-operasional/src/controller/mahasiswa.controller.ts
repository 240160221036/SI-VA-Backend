import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import * as mahasiswaService from "../service/mahasiswa.service.ts";

const bacaNim = (raw: string | string[] | undefined): string => {
  if (typeof raw !== "string" || !/^[A-Za-z0-9-]{4,20}$/.test(raw.trim())) {
    throw validationError(["Parameter nim wajib berupa 4–20 karakter alfanumerik"]);
  }
  return raw.trim();
};

export const handlerDaftarMahasiswa: RequestHandler = async (req, res) => {
  const { prodi, angkatan } = req.query;
  const errors: string[] = [];
  let prodiFilter: string | undefined;
  let angkatanFilter: number | undefined;

  if (prodi !== undefined) {
    if (typeof prodi !== "string" || !prodi.trim()) errors.push("Query prodi harus teks tidak kosong");
    else prodiFilter = prodi.trim();
  }
  if (angkatan !== undefined) {
    if (typeof angkatan !== "string" || !/^\d{4}$/.test(angkatan)) {
      errors.push("Query angkatan harus 4 digit bilangan bulat");
    } else {
      angkatanFilter = Number(angkatan);
    }
  }
  if (errors.length > 0) throw validationError(errors, "Parameter filter tidak valid");

  const items = await mahasiswaService.ambilDaftarMahasiswa({
    ...(prodiFilter !== undefined ? { prodi: prodiFilter } : {}),
    ...(angkatanFilter !== undefined ? { angkatan: angkatanFilter } : {}),
  });

  res.status(200).json({
    success: true,
    message: "Daftar mahasiswa berhasil diambil",
    data: { total: items.length, items },
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailMahasiswa: RequestHandler = async (req, res) => {
  const item = await mahasiswaService.ambilMahasiswaByNim(bacaNim(req.params.nim));
  res.status(200).json({
    success: true,
    message: "Detail mahasiswa berhasil diambil",
    data: item,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerCreateMahasiswa: RequestHandler = async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nim, nama, prodi, angkatan } = body;
  const errors: string[] = [];

  if (typeof nim !== "string" || !/^[A-Za-z0-9-]{4,20}$/.test(nim.trim())) {
    errors.push("nim wajib 4–20 karakter alfanumerik");
  }
  if (typeof nama !== "string" || nama.trim().length < 3 || nama.trim().length > 100) {
    errors.push("nama wajib 3–100 karakter");
  }
  if (typeof prodi !== "string" || prodi.trim().length < 2 || prodi.trim().length > 80) {
    errors.push("prodi wajib 2–80 karakter");
  }
  if (
    typeof angkatan !== "number" ||
    !Number.isSafeInteger(angkatan) ||
    angkatan < 2000 ||
    angkatan > 2100
  ) {
    errors.push("angkatan wajib bilangan bulat 2000–2100");
  }
  if (errors.length > 0) throw validationError(errors, "Data mahasiswa tidak valid");

  // Prisma P2002 jika nim duplikat otomatis jadi 409 CONFLICT di errorHandler
  const baru = await mahasiswaService.buatMahasiswa({
    nim: (nim as string).trim(),
    nama: (nama as string).trim(),
    prodi: (prodi as string).trim(),
    angkatan: angkatan as number,
  });

  res.status(201).json({
    success: true,
    message: "Mahasiswa berhasil ditambahkan",
    data: baru,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerPatchMahasiswa: RequestHandler = async (req, res) => {
  const nim = bacaNim(req.params.nim);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nama, prodi, angkatan } = body;
  const errors: string[] = [];

  if (nama === undefined && prodi === undefined && angkatan === undefined) {
    errors.push("Minimal satu field harus diisi");
  }
  if (nama !== undefined && (typeof nama !== "string" || nama.trim().length < 3)) {
    errors.push("nama minimal 3 karakter");
  }
  if (prodi !== undefined && (typeof prodi !== "string" || prodi.trim().length < 2)) {
    errors.push("prodi minimal 2 karakter");
  }
  if (
    angkatan !== undefined &&
    (typeof angkatan !== "number" || !Number.isSafeInteger(angkatan) || angkatan < 2000 || angkatan > 2100)
  ) {
    errors.push("angkatan wajib bilangan bulat 2000–2100");
  }
  if (errors.length > 0) throw validationError(errors, "Data perubahan tidak valid");

  // Prisma P2025 bila NIM tidak ada otomatis jadi 404 NOT_FOUND di errorHandler
  const updated = await mahasiswaService.perbaruiMahasiswaByNim(nim, {
    ...(typeof nama === "string" ? { nama: nama.trim() } : {}),
    ...(typeof prodi === "string" ? { prodi: prodi.trim() } : {}),
    ...(typeof angkatan === "number" ? { angkatan } : {}),
  });

  res.status(200).json({
    success: true,
    message: "Data mahasiswa berhasil diperbarui",
    data: updated,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDeleteMahasiswa: RequestHandler = async (req, res) => {
  const nim = bacaNim(req.params.nim);
  // Prisma P2025 bila NIM tidak ada otomatis jadi 404 NOT_FOUND di errorHandler
  await mahasiswaService.hapusMahasiswaByNim(nim);
  res.status(204).send();
};

