import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasiLatihan } from "./latihan-15.ts";

describe("Latihan Individu Pertemuan 15 — Env Validation & Preflight Checks", () => {
  it("menerima konfigurasi development valid dengan CORS_ORIGIN", () => {
    const res = bacaKonfigurasiLatihan({
      NODE_ENV: "development",
      PORT: "3015",
      CORS_ORIGIN: "http://localhost:5173,https://akademik.local",
    });
    assert.equal(res.valid, true);
    assert.deepEqual(res.config?.corsOrigin, ["http://localhost:5173", "https://akademik.local"]);
  });

  it("menolak NODE_ENV=production tanpa DATABASE_URL", () => {
    const res = bacaKonfigurasiLatihan({ NODE_ENV: "production" });
    assert.equal(res.valid, false);
    assert.ok(res.masalah.some((m) => m.includes("DATABASE_URL")));
  });

  it("menolak PORT=70000 dengan pesan rentang port 1-65535", () => {
    const res = bacaKonfigurasiLatihan({ PORT: "70000" });
    assert.equal(res.valid, false);
    assert.ok(res.masalah.some((m) => m.includes("70000")));
  });
});

