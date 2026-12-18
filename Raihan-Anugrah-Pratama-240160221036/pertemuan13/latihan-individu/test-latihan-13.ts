import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  AppErrorLatihan,
  TokoMahasiswaLatihan,
  validasiMahasiswaLatihan,
} from "./latihan-13.ts";

describe("Latihan Individu Pertemuan 13 — DELETE, Filter Case-Insensitive, & Validasi", () => {
  const toko = new TokoMahasiswaLatihan();

  beforeEach(() => {
    toko.kosongkan();
  });

  it("menolak nama sepanjang 101 karakter dengan VALIDATION_ERROR (400)", () => {
    assert.throws(
      () =>
        validasiMahasiswaLatihan({
          nim: "240160221036",
          nama: "A".repeat(101),
          prodi: "Sistem Informasi",
          angkatan: 2024,
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppErrorLatihan);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  it("melakukan filter nama dan prodi secara case-insensitive", () => {
    toko.tambah({
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    });
    const hasil = toko.cari({ nama: "raihan", prodi: "sistem informasi" });
    assert.equal(hasil.length, 1);
    assert.equal(hasil[0].nim, "240160221036");
  });

  it("assertion berbasis code CONFLICT tetap lulus meski teks message diubah", () => {
    toko.tambah({
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    });
    assert.throws(
      () =>
        toko.tambah({
          nim: "240160221036",
          nama: "Raihan Duplikat",
          prodi: "Sistem Informasi",
          angkatan: 2024,
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppErrorLatihan);
        assert.equal(err.statusCode, 409);
        assert.equal(err.code, "CONFLICT");
        return true;
      },
    );
  });

  it("menghapus data yang ada dan melempar NOT_FOUND (404) bila NIM tidak ditemukan", () => {
    toko.tambah({
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    });
    toko.hapus("240160221036");
    assert.equal(toko.cari().length, 0);

    assert.throws(
      () => toko.hapus("240160221036"),
      (err: unknown) => {
        assert.ok(err instanceof AppErrorLatihan);
        assert.equal(err.statusCode, 404);
        assert.equal(err.code, "NOT_FOUND");
        return true;
      },
    );
  });
});

