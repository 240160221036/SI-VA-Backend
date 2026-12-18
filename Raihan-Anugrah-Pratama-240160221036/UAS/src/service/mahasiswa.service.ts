import { getPrisma } from "../config/client.ts";
import { notFoundError } from "../errors/app-error.ts";
import type {
  FilterMahasiswaValid,
  MahasiswaPatchValid,
  MahasiswaValid,
} from "../validation/mahasiswa.validation.ts";

export const buatMahasiswa = async (data: MahasiswaValid) =>
  getPrisma().mahasiswa.create({ data });

export const ambilDaftarMahasiswa = async (filter: FilterMahasiswaValid) =>
  getPrisma().mahasiswa.findMany({
    where: {
      ...(filter.prodi !== undefined ? { prodi: filter.prodi } : {}),
      ...(filter.angkatan !== undefined ? { angkatan: filter.angkatan } : {}),
    },
    orderBy: { nim: "asc" },
  });

export const ambilMahasiswaByNim = async (nim: string) => {
  const item = await getPrisma().mahasiswa.findUnique({ where: { nim } });
  if (!item) throw notFoundError(`Mahasiswa dengan NIM ${nim} tidak ditemukan`);
  return item;
};

export const perbaruiMahasiswaByNim = async (nim: string, data: MahasiswaPatchValid) =>
  getPrisma().mahasiswa.update({ where: { nim }, data });

export const hapusMahasiswaByNim = async (nim: string) =>
  getPrisma().mahasiswa.delete({ where: { nim } });

