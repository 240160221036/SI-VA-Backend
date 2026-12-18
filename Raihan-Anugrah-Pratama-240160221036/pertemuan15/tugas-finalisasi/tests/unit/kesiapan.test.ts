import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi } from "../../src/config/env.ts";
import { hitungUptime, susunKesiapan } from "../../src/health/kesiapan.ts";

describe("Unit Test Liveness & Readiness (Pertemuan 15)", () => {
  it("menghitung uptime dalam detik penuh", () => {
    assert.equal(hitungUptime(1000, 6500), 5);
  });

  it("mengembalikan status siap saat konfigurasi dan database baik, serta belum saat database gagal", () => {
    const cfg = bacaKonfigurasi({ NODE_ENV: "test" });
    const siap = susunKesiapan(cfg, 1000, true, 4000);
    assert.equal(siap.status, "siap");
    assert.equal(siap.uptimeDetik, 3);

    const belum = susunKesiapan(cfg, 1000, false, 4000);
    assert.equal(belum.status, "belum");
  });
});

