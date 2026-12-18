import { prisma } from "../config/client.ts";
import { notFoundError } from "../errors/app-error.ts";
import type {
  FilterMahasiswaValid,
  MahasiswaPatchValid,
  MahasiswaValid,
} from "../validation/mahasiswa.validation.ts";

export const buatMahasiswa = async (data: MahasiswaValid) => prisma.mahasiswa.create({ data });

export const ambilDaftarMahasiswa = async (filter: FilterMahasiswaValid) =>
  prisma.mahasiswa.findMany({
    where: {
      ...(filter.prodi !== undefined ? { prodi: filter.prodi } : {}),
      ...(filter.angkatan !== undefined ? { angkatan: filter.angkatan } : {}),
    },
    orderBy: { nim: "asc" },
  });

export const ambilMahasiswaByNim = async (nim: string) => {
  const item = await prisma.mahasiswa.findUnique({ where: { nim } });
  if (!item) throw notFoundError(`Mahasiswa dengan NIM ${nim} tidak ditemukan`);
  return item;
};

export const perbaruiMahasiswaByNim = async (nim: string, data: MahasiswaPatchValid) =>
  prisma.mahasiswa.update({ where: { nim }, data });

export const hapusMahasiswaByNim = async (nim: string) =>
  prisma.mahasiswa.delete({ where: { nim } });

