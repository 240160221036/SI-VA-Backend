import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { validasiLogin, validasiRegister } from "../../src/validation/auth.validation.ts";
import {
  validasiDataMahasiswa,
  validasiFilterMahasiswa,
  validasiNimParam,
  validasiPatchMahasiswa,
} from "../../src/validation/mahasiswa.validation.ts";

describe("Unit Test Validasi UAS (Auth & Mahasiswa)", () => {
  it("menerima data mahasiswa valid dan membersihkan spasi", () => {
    const hasil = validasiDataMahasiswa({
      nim: " 240160221036 ",
      nama: " Raihan Anugrah Pratama ",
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

  it("menolak registrasi jika client mencoba mengirim field role", () => {
    assert.throws(
      () =>
        validasiRegister({
          nim: "240160221036",
          nama: "Raihan",
          email: "raihan@siakad.local",
          password: "PasswordAman123",
          role: "admin",
        }),
      (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
    );
  });

  it("menormalisasi email login menjadi huruf kecil", () => {
    const hasil = validasiLogin({ email: "  Raihan@Siakad.Local ", password: "PasswordAman123" });
    assert.equal(hasil.email, "raihan@siakad.local");
  });

  it("mengumpulkan error validasi mahasiswa dalam satu AppError", () => {
    assert.throws(
      () => validasiDataMahasiswa({ nim: "", nama: "", prodi: "", angkatan: "2024" }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.ok(Array.isArray(err.details) && err.details.length === 4);
        return true;
      },
    );
  });

  it("menolak PATCH kosong, filter angkatan non-digit, dan NIM pendek", () => {
    assert.throws(() => validasiPatchMahasiswa({}), (e) => e instanceof AppError);
    assert.throws(() => validasiFilterMahasiswa({ angkatan: "abc" }), (e) => e instanceof AppError);
    assert.throws(() => validasiNimParam("12"), (e) => e instanceof AppError);
  });
});
