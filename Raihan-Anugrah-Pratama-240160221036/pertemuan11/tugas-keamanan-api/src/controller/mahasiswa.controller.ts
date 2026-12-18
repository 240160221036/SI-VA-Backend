import type { Request, Response } from "express";
import * as mahasiswaService from "../service/mahasiswa.service.ts";

const bacaNim = (raw: string | string[] | undefined): string | null => {
  if (typeof raw !== "string") return null;
  const nim = raw.trim();
  return nim.length >= 4 && nim.length <= 20 && /^[A-Za-z0-9-]+$/.test(nim) ? nim : null;
};

export const handlerDaftarMahasiswa = async (req: Request, res: Response) => {
  const prodi = typeof req.query.prodi === "string" ? req.query.prodi.trim() : undefined;
  const angkatan = typeof req.query.angkatan === "string" ? Number(req.query.angkatan) : undefined;
  const items = await mahasiswaService.ambilDaftarMahasiswa({
    ...(prodi !== undefined ? { prodi } : {}),
    ...(angkatan !== undefined ? { angkatan } : {}),
  });
  return res.status(200).json({
    success: true,
    message: "Daftar mahasiswa berhasil diambil",
    data: { total: items.length, items },
  });
};

export const handlerDetailMahasiswa = async (req: Request, res: Response) => {
  const nim = bacaNim(req.params.nim);
  if (!nim) return res.status(400).json({ success: false, message: "Parameter nim tidak valid" });
  const item = await mahasiswaService.ambilMahasiswaByNim(nim);
  if (!item) return res.status(404).json({ success: false, message: "Mahasiswa tidak ditemukan" });
  return res.status(200).json({ success: true, message: "Detail mahasiswa berhasil diambil", data: item });
};

export const handlerCreateMahasiswa = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nim, nama, prodi, angkatan } = body;
  const errors: string[] = [];

  if (typeof nim !== "string" || !/^[A-Za-z0-9-]{4,20}$/.test(nim.trim())) {
    errors.push("nim wajib berupa 4–20 karakter alfanumerik");
  }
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
    errors.push("angkatan wajib bilangan bulat aman antara 2000–2100");
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Data mahasiswa tidak valid", details: errors });
  }

  const nimClean = (nim as string).trim();
  if (await mahasiswaService.ambilMahasiswaByNim(nimClean)) {
    return res.status(409).json({ success: false, message: "NIM mahasiswa sudah terdaftar" });
  }
  const baru = await mahasiswaService.buatMahasiswa({
    nim: nimClean,
    nama: (nama as string).trim(),
    prodi: (prodi as string).trim(),
    angkatan: angkatan as number,
  });
  return res.status(201).json({ success: true, message: "Mahasiswa berhasil ditambahkan", data: baru });
};

export const handlerPatchMahasiswa = async (req: Request, res: Response) => {
  const nim = bacaNim(req.params.nim);
  if (!nim) return res.status(400).json({ success: false, message: "Parameter nim tidak valid" });
  if (!(await mahasiswaService.ambilMahasiswaByNim(nim))) {
    return res.status(404).json({ success: false, message: "Mahasiswa tidak ditemukan" });
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const { nama, prodi, angkatan } = body;
  const errors: string[] = [];
  if (nama === undefined && prodi === undefined && angkatan === undefined) {
    errors.push("Minimal satu field harus diisi");
  }
  if (nama !== undefined && (typeof nama !== "string" || nama.trim().length < 3 || nama.trim().length > 100)) {
    errors.push("nama harus 3–100 karakter");
  }
  if (prodi !== undefined && (typeof prodi !== "string" || prodi.trim().length < 2 || prodi.trim().length > 80)) {
    errors.push("prodi harus 2–80 karakter");
  }
  if (
    angkatan !== undefined &&
    (typeof angkatan !== "number" || !Number.isSafeInteger(angkatan) || angkatan < 2000 || angkatan > 2100)
  ) {
    errors.push("angkatan harus bilangan bulat aman 2000–2100");
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Data perubahan tidak valid", details: errors });
  }
  const updated = await mahasiswaService.perbaruiMahasiswaByNim(nim, {
    ...(typeof nama === "string" ? { nama: nama.trim() } : {}),
    ...(typeof prodi === "string" ? { prodi: prodi.trim() } : {}),
    ...(typeof angkatan === "number" ? { angkatan } : {}),
  });
  return res.status(200).json({ success: true, message: "Data mahasiswa berhasil diperbarui", data: updated });
};

export const handlerDeleteMahasiswa = async (req: Request, res: Response) => {
  const nim = bacaNim(req.params.nim);
  if (!nim) return res.status(400).json({ success: false, message: "Parameter nim tidak valid" });
  if (!(await mahasiswaService.ambilMahasiswaByNim(nim))) {
    return res.status(404).json({ success: false, message: "Mahasiswa tidak ditemukan" });
  }
  await mahasiswaService.hapusMahasiswaByNim(nim);
  return res.status(204).send();
};

