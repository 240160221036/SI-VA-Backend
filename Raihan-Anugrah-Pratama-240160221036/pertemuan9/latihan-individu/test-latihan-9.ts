import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TokoAkunLatihan, hashPassword, verifikasiPassword } from "./latihan-9.ts";

describe("Latihan Individu Pertemuan 9 — NIM Unik, Scrypt Hashing, dan Login", () => {
  it("menghasilkan hash unik dengan salt berbeda meski password sama", async () => {
    const h1 = await hashPassword("rahasia123");
    const h2 = await hashPassword("rahasia123");
    assert.notEqual(h1, h2);
    assert.ok(h1.startsWith("scrypt$"));
    assert.equal(await verifikasiPassword("rahasia123", h1), true);
    assert.equal(await verifikasiPassword("salah123", h1), false);
  });

  it("menerima register valid dengan NIM dan menyembunyikan passwordHash", async () => {
    const toko = new TokoAkunLatihan();
    const res = await toko.register({
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      email: "raihan@akademik.test",
      password: "PasswordAman123",
    });
    assert.equal(res.status, 201);
    const data = res.body.data as Record<string, unknown>;
    assert.equal(data.nim, "240160221036");
    assert.equal("passwordHash" in data, false);
  });

  it("menolak format NIM tidak valid (400) dan NIM duplikat (409)", async () => {
    const toko = new TokoAkunLatihan();
    const invalid = await toko.register({
      nim: "ABC",
      nama: "Raihan",
      email: "raihan@akademik.test",
      password: "PasswordAman123",
    });
    assert.equal(invalid.status, 400);

    await toko.register({
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      email: "raihan@akademik.test",
      password: "PasswordAman123",
    });
    const dupNim = await toko.register({
      nim: "240160221036",
      nama: "Mahasiswa Lain",
      email: "lain@akademik.test",
      password: "PasswordAman123",
    });
    assert.equal(dupNim.status, 409);
  });

  it("menguji login benar (200), password salah (401), email tidak terdaftar (401), dan tipe field keliru (400)", async () => {
    const toko = new TokoAkunLatihan();
    await toko.register({
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      email: "raihan@akademik.test",
      password: "PasswordAman123",
    });

    const ok = await toko.login({ email: "raihan@akademik.test", password: "PasswordAman123" });
    assert.equal(ok.status, 200);

    const wrongPass = await toko.login({ email: "raihan@akademik.test", password: "SalahPassword" });
    assert.equal(wrongPass.status, 401);

    const notFound = await toko.login({ email: "tidakada@akademik.test", password: "PasswordAman123" });
    assert.equal(notFound.status, 401);
    assert.equal(wrongPass.body.message, notFound.body.message);

    const wrongType = await toko.login({ email: 12345, password: true });
    assert.equal(wrongType.status, 400);
  });
});

