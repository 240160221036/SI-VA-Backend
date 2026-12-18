import { prisma } from "../config/client.ts";

export const buatMahasiswa = async (data: {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: number;
}) => prisma.mahasiswa.create({ data });

export const ambilDaftarMahasiswa = async (filter?: { prodi?: string; angkatan?: number }) =>
  prisma.mahasiswa.findMany({
    where: {
      ...(filter?.prodi !== undefined ? { prodi: filter.prodi } : {}),
      ...(filter?.angkatan !== undefined ? { angkatan: filter.angkatan } : {}),
    },
    orderBy: { nim: "asc" },
  });

export const ambilMahasiswaByNim = async (nim: string) =>
  prisma.mahasiswa.findUnique({ where: { nim } });

export const perbaruiMahasiswaByNim = async (
  nim: string,
  data: { nama?: string; prodi?: string; angkatan?: number },
) => prisma.mahasiswa.update({ where: { nim }, data });

export const hapusMahasiswaByNim = async (nim: string) =>
  prisma.mahasiswa.delete({ where: { nim } });

