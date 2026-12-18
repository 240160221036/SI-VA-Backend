import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buatLogger,
  forbiddenError,
  notFoundError,
  validasiPortEnv,
} from "./latihan-12.ts";

describe("Latihan Individu Pertemuan 12 — AppError, Redaksi Log, & Validasi Env", () => {
  it("membuat AppError NOT_FOUND (404) dan FORBIDDEN (403) dengan kode stabil", () => {
    const e404 = notFoundError("Mahasiswa NIM 999 tidak ditemukan");
    const e403 = forbiddenError("Role mahasiswa tidak berhak menghapus data");
    assert.equal(e404.statusCode, 404);
    assert.equal(e404.code, "NOT_FOUND");
    assert.equal(e403.statusCode, 403);
    assert.equal(e403.code, "FORBIDDEN");
  });

  it("menyaring baris log debug/info ketika LOG_LEVEL=warn", () => {
    const sinkWarn: string[] = [];
    const logWarn = buatLogger("warn", sinkWarn);
    logWarn.debug("detail query");
    logWarn.info("request selesai");
    logWarn.warn("validasi ditolak");
    logWarn.error("gagal database");
    assert.equal(sinkWarn.length, 2);

    const sinkDebug: string[] = [];
    const logDebug = buatLogger("debug", sinkDebug);
    logDebug.debug("detail query");
    logDebug.info("request selesai");
    logDebug.warn("validasi ditolak");
    assert.equal(sinkDebug.length, 3);
  });

  it("menyensor field password & token menjadi [REDACTED] pada log JSON", () => {
    const sink: string[] = [];
    const log = buatLogger("info", sink);
    log.info("percobaan login", {
      email: "raihan@akademik.test",
      password: "PasswordRahasia123",
      token: "eyJhbGciOiJIUzI1NiJ9.xxx",
    });
    const parsed = JSON.parse(sink[0]) as Record<string, unknown>;
    assert.equal(parsed.email, "raihan@akademik.test");
    assert.equal(parsed.password, "[REDACTED]");
    assert.equal(parsed.token, "[REDACTED]");
  });

  it("menolak nilai PORT tidak valid (PORT=abc) dengan pesan konfigurasi jelas", () => {
    assert.throws(
      () => validasiPortEnv("abc"),
      /Konfigurasi PORT harus bilangan bulat 1–65535, diterima "abc"/,
    );
  });
});

