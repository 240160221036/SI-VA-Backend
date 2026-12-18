import { prisma } from "../config/client.ts";

export type DataMahasiswa = {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: number;
};

export type PerbaruiMahasiswa = {
  nama?: string;
  prodi?: string;
  angkatan?: number;
};

export const buatMahasiswa = async (data: DataMahasiswa) => {
  return prisma.mahasiswa.create({
    data: {
      nim: data.nim,
      nama: data.nama,
      prodi: data.prodi,
      angkatan: data.angkatan,
    },
  });
};

export const ambilDaftarMahasiswa = async (filter?: {
  prodi?: string;
  angkatan?: number;
}) => {
  return prisma.mahasiswa.findMany({
    where: {
      ...(filter?.prodi !== undefined ? { prodi: filter.prodi } : {}),
      ...(filter?.angkatan !== undefined ? { angkatan: filter.angkatan } : {}),
    },
    orderBy: { nim: "asc" },
  });
};

export const ambilMahasiswaByNim = async (nim: string) => {
  return prisma.mahasiswa.findUnique({ where: { nim } });
};

export const perbaruiMahasiswaByNim = async (
  nim: string,
  data: PerbaruiMahasiswa,
) => {
  return prisma.mahasiswa.update({
    where: { nim },
    data: {
      ...(data.nama !== undefined ? { nama: data.nama } : {}),
      ...(data.prodi !== undefined ? { prodi: data.prodi } : {}),
      ...(data.angkatan !== undefined ? { angkatan: data.angkatan } : {}),
    },
  });
};

export const hapusMahasiswaByNim = async (nim: string) => {
  return prisma.mahasiswa.delete({ where: { nim } });
};

