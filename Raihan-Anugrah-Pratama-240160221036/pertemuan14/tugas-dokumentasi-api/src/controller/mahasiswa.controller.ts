import type { RequestHandler } from "express";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import * as mahasiswaService from "../service/mahasiswa.service.ts";
import {
  validasiDataMahasiswa,
  validasiFilter,
  validasiNimParam,
} from "../validation/mahasiswa.validation.ts";

export const handlerDaftarMahasiswa: RequestHandler = async (req, res) => {
  const filter = validasiFilter(req.query as Record<string, unknown>);
  const items = await mahasiswaService.ambilDaftarMahasiswa(filter);
  res.status(200).json({
    success: true,
    message: "Daftar mahasiswa berhasil ditampilkan",
    data: items,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailMahasiswa: RequestHandler = async (req, res) => {
  const nim = validasiNimParam(req.params.nim);
  const item = await mahasiswaService.ambilMahasiswaByNim(nim);
  res.status(200).json({
    success: true,
    message: "Detail mahasiswa berhasil ditampilkan",
    data: item,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerCreateMahasiswa: RequestHandler = async (req, res) => {
  const data = validasiDataMahasiswa(req.body);
  const baru = await mahasiswaService.buatMahasiswa(data);
  res.status(201).json({
    success: true,
    message: "Mahasiswa berhasil ditambahkan",
    data: baru,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDeleteMahasiswa: RequestHandler = async (req, res) => {
  const nim = validasiNimParam(req.params.nim);
  await mahasiswaService.hapusMahasiswaByNim(nim);
  res.status(204).send();
};

