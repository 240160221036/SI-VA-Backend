import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

describe("Unit Test Kontrak OpenAPI 3.1 UAS", () => {
  it("contoh pada seluruh components.schemas sesuai dengan skemanya", () => {
    const schemas = dokumenOpenAPI.components.schemas;
    for (const [nama, skema] of Object.entries(schemas)) {
      if (skema.example !== undefined) {
        assert.equal(cocokSkema(skema, skema.example, schemas), true, `Contoh skema ${nama} gagal`);
      }
    }
  });

  it("mencantumkan endpoint kesehatan, auth, dan mahasiswa lengkap", () => {
    assert.ok("/health" in dokumenOpenAPI.paths);
    assert.ok("/ready" in dokumenOpenAPI.paths);
    assert.ok("/api/auth/register" in dokumenOpenAPI.paths);
    assert.ok("/api/auth/login" in dokumenOpenAPI.paths);
    assert.ok("/api/mahasiswa" in dokumenOpenAPI.paths);
    assert.ok("/api/mahasiswa/{nim}" in dokumenOpenAPI.paths);
  });
});
