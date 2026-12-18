import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";

describe("Unit Test Konfigurasi Environment (Pertemuan 15)", () => {
  it("menerima konfigurasi development valid dan membekukannya dengan Object.freeze", () => {
    const cfg = bacaKonfigurasi({ NODE_ENV: "development", PORT: "3015" });
    assert.equal(cfg.lingkungan, "development");
    assert.equal(cfg.port, 3015);
    assert.equal(Object.isFrozen(cfg), true);
  });

  it("melaporkan seluruh masalah konfigurasi sekaligus dalam satu KonfigurasiError", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production", PORT: "70000", LOG_LEVEL: "verbose" }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.equal(err.masalah.length, 3);
        return true;
      },
    );
  });

  it("menyamarkan kredensial pada URL database", () => {
    assert.equal(
      samarkanDatabaseUrl("postgres://admin:rahasia123@db.host:5432/akademik"),
      "postgres://***@db.host:5432/akademik",
    );
  });
});

