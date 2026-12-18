import { prisma } from "../config/client.ts";
import { notFoundError } from "../errors/app-error.ts";
import type { FilterValid, MahasiswaValid } from "../validation/mahasiswa.validation.ts";

export const buatMahasiswa = async (data: MahasiswaValid) => prisma.mahasiswa.create({ data });

export const ambilDaftarMahasiswa = async (filter: FilterValid) =>
  prisma.mahasiswa.findMany({
    where: {
      ...(filter.prodi !== undefined ? { prodi: filter.prodi } : {}),
      ...(filter.angkatan !== undefined ? { angkatan: filter.angkatan } : {}),
    },
    orderBy: { nim: "asc" },
  });

export const ambilMahasiswaByNim = async (nim: string) => {
  const m = await prisma.mahasiswa.findUnique({ where: { nim } });
  if (!m) throw notFoundError(`Mahasiswa dengan NIM ${nim} tidak ditemukan`);
  return m;
};

export const hapusMahasiswaByNim = async (nim: string) =>
  prisma.mahasiswa.delete({ where: { nim } });

