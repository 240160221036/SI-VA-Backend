import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import {
  validasiDataMahasiswa,
  validasiFilterMahasiswa,
  validasiNimParam,
  validasiPatchMahasiswa,
} from "../../src/validation/mahasiswa.validation.ts";

describe("Unit Test Validasi Mahasiswa (Pertemuan 13)", () => {
  it("menerima data mahasiswa lengkap dan membersihkan spasi di sekitar teks", () => {
    const hasil = validasiDataMahasiswa({
      nim: "  240160221036 ",
      nama: "  Raihan Anugrah Pratama ",
      prodi: " Sistem Informasi ",
      angkatan: 2024,
    });
    assert.deepEqual(hasil, {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    });
  });

  it("mengumpulkan seluruh pesan error validasi dalam satu AppError VALIDATION_ERROR", () => {
    assert.throws(
      () => validasiDataMahasiswa({ nim: "", nama: "", prodi: "", angkatan: "2024" }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.statusCode, 400);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.ok(Array.isArray(err.details) && err.details.length === 4);
        return true;
      },
    );
  });

  it("menolak body PATCH tanpa satu pun field perubahan", () => {
    assert.throws(
      () => validasiPatchMahasiswa({}),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  it("menerima query filter prodi dan angkatan yang sah serta menolak angkatan non-digit", () => {
    assert.deepEqual(validasiFilterMahasiswa({ prodi: " Sistem Informasi ", angkatan: "2024" }), {
      prodi: "Sistem Informasi",
      angkatan: 2024,
    });
    assert.throws(
      () => validasiFilterMahasiswa({ angkatan: "abc" }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });

  it("menolak parameter nim yang terlalu pendek", () => {
    assert.throws(
      () => validasiNimParam("12"),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });
});

