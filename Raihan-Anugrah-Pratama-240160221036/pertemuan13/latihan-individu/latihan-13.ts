/**
 * Pertemuan 13 — Latihan Individu: Unit & Integrasi Uji DELETE 204/404, Case-Insensitive Filter, & Panjang Nama
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

export type MahasiswaLatihan = {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: number;
};

export class AppErrorLatihan extends Error {
  readonly statusCode: number;
  readonly code: "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT";
  readonly details?: string[];

  constructor(
    message: string,
    statusCode: number,
    code: "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT",
    details?: string[],
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validasiMahasiswaLatihan = (body: Record<string, unknown>): MahasiswaLatihan => {
  const errors: string[] = [];
  const nim = typeof body.nim === "string" ? body.nim.trim() : "";
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const prodi = typeof body.prodi === "string" ? body.prodi.trim() : "";
  const angkatan = body.angkatan;

  if (nim.length < 4 || nim.length > 20) errors.push("nim wajib 4–20 karakter");
  if (nama.length < 1 || nama.length > 100) errors.push("nama wajib 1–100 karakter");
  if (prodi.length < 2 || prodi.length > 80) errors.push("prodi wajib 2–80 karakter");
  if (typeof angkatan !== "number" || !Number.isInteger(angkatan) || angkatan < 2000 || angkatan > 2100) {
    errors.push("angkatan wajib bilangan bulat 2000–2100");
  }
  if (errors.length > 0) {
    throw new AppErrorLatihan("Masukan tidak valid", 400, "VALIDATION_ERROR", errors);
  }
  return { nim, nama, prodi, angkatan: angkatan as number };
};

export class TokoMahasiswaLatihan {
  private data = new Map<string, MahasiswaLatihan>();

  kosongkan() {
    this.data.clear();
  }

  tambah(input: Record<string, unknown>): MahasiswaLatihan {
    const bersih = validasiMahasiswaLatihan(input);
    const key = bersih.nim.toLowerCase();
    if (this.data.has(key)) {
      throw new AppErrorLatihan("NIM sudah ada di sistem (teks pesan berubah)", 409, "CONFLICT");
    }
    this.data.set(key, bersih);
    return bersih;
  }

  cari(filter?: { nama?: string; prodi?: string }): MahasiswaLatihan[] {
    const semua = [...this.data.values()];
    return semua.filter((m) => {
      const okNama =
        !filter?.nama || m.nama.toLowerCase().includes(filter.nama.trim().toLowerCase());
      const okProdi =
        !filter?.prodi || m.prodi.toLowerCase() === filter.prodi.trim().toLowerCase();
      return okNama && okProdi;
    });
  }

  hapus(nim: string): void {
    const key = nim.trim().toLowerCase();
    if (!this.data.has(key)) {
      throw new AppErrorLatihan(`Mahasiswa ${nim} tidak ditemukan`, 404, "NOT_FOUND");
    }
    this.data.delete(key);
  }
}

