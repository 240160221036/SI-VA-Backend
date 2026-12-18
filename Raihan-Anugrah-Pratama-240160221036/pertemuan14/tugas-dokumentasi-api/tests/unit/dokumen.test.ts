import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

describe("Unit Test Dokumen OpenAPI 3.1 (Pertemuan 14)", () => {
  it("memiliki struktur wajib openapi, info, servers, tags, paths, dan components", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.length > 0);
    assert.ok(dokumenOpenAPI.servers.length > 0);
    assert.ok(dokumenOpenAPI.tags.length >= 2);
    assert.ok("/api/mahasiswa" in dokumenOpenAPI.paths);
    assert.ok("Mahasiswa" in dokumenOpenAPI.components.schemas);
  });

  it("contoh pada seluruh components.schemas sesuai dengan skemanya sendiri", () => {
    const daftar = dokumenOpenAPI.components.schemas;
    for (const [nama, skema] of Object.entries(daftar)) {
      if (skema.example !== undefined) {
        assert.equal(cocokSkema(skema, skema.example, daftar), true, `Contoh skema ${nama} tidak valid`);
      }
    }
  });

  it("menolak objek mahasiswa tanpa nim atau angkatan di luar rentang", () => {
    const daftar = dokumenOpenAPI.components.schemas;
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/MahasiswaBaru" },
        { nama: "Raihan", prodi: "Sistem Informasi", angkatan: 2024 },
        daftar,
      ),
      false,
    );
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/MahasiswaBaru" },
        { nim: "240160221036", nama: "Raihan", prodi: "Sistem Informasi", angkatan: 1995 },
        daftar,
      ),
      false,
    );
  });
});

