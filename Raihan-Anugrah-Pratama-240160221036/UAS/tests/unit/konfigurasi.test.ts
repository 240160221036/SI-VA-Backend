import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";
import { redaksi } from "../../src/logger/logger.ts";

describe("Unit Test Konfigurasi & Redaksi Log UAS", () => {
  it("menerima konfigurasi valid dan membekukan objek dengan Object.freeze", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "development",
      PORT: "3016",
      JWT_SECRET: "secret-uas-minimal-32-byte-panjang-sekali",
    });
    assert.equal(cfg.port, 3016);
    assert.equal(Object.isFrozen(cfg), true);
  });

  it("melaporkan semua error konfigurasi sekaligus saat production tidak lengkap", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          PORT: "70000",
          LOG_LEVEL: "verbose",
          JWT_SECRET: "pendek",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.equal(err.masalah.length, 4);
        return true;
      },
    );
  });

  it("menyamarkan URL database dan menyensor kunci sensitif pada log", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://user:rahasia@db.host:5432/siakad"),
      "postgresql://***@db.host:5432/siakad",
    );
    const censored = redaksi({ email: "a@b.c", password: "123", token: "abc" }) as Record<string, unknown>;
    assert.equal(censored.password, "[REDACTED]");
    assert.equal(censored.token, "[REDACTED]");
  });
});
