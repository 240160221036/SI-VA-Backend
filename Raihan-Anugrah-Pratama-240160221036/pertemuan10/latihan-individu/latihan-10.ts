/**
 * Pertemuan 10 — Latihan Individu: Penambahan Role Ke-3 ("staf"), Verifikasi Signature & Exp JWT
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

import { createHmac, timingSafeEqual } from "node:crypto";

export type RolePengguna = "mahasiswa" | "dosen" | "staf";

export type KlaimJwt = {
  sub: number;
  role: RolePengguna;
  iat: number;
  exp: number;
};

const toBase64Url = (obj: unknown): string =>
  Buffer.from(JSON.stringify(obj)).toString("base64url");

export const buatJwt = (
  sub: number,
  role: RolePengguna,
  secret: string,
  expiresInSec = 900,
): string => {
  if (Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET minimal 32 byte");
  }
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url({ alg: "HS256", typ: "JWT" });
  const payload = toBase64Url({ sub, role, iat: now, exp: now + expiresInSec });
  const signature = createHmac("sha256", secret)
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${signature}`;
};

export const verifikasiJwt = (
  token: string,
  secret: string,
  nowSec = Math.floor(Date.now() / 1000),
): { valid: true; klaim: KlaimJwt } | { valid: false; reason: string } => {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { valid: false, reason: "Format token tidak valid" };
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const expectedSig = createHmac("sha256", secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest();
  const actualSig = Buffer.from(sigB64, "base64url");
  if (
    actualSig.length !== expectedSig.length ||
    !timingSafeEqual(actualSig, expectedSig)
  ) {
    return { valid: false, reason: "Signature token tidak valid" };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as Partial<KlaimJwt>;
    if (
      typeof parsed.sub !== "number" ||
      typeof parsed.role !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return { valid: false, reason: "Klaim token tidak lengkap" };
    }
    if (parsed.exp <= nowSec) {
      return { valid: false, reason: "Token sudah kedaluwarsa" };
    }
    return { valid: true, klaim: parsed as KlaimJwt };
  } catch {
    return { valid: false, reason: "Payload token rusak" };
  }
};

export const cekAksesEndpointStaf = (
  authHeader: string | undefined,
  secret: string,
): { status: number; body: Record<string, unknown> } => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      status: 401,
      body: { success: false, message: "Token tidak ditemukan" },
    };
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const verif = verifikasiJwt(token, secret);
  if (!verif.valid) {
    return {
      status: 401,
      body: { success: false, message: verif.reason },
    };
  }
  if (verif.klaim.role !== "staf") {
    return {
      status: 403,
      body: {
        success: false,
        message: "Akses ditolak: endpoint khusus role staf",
      },
    };
  }
  return {
    status: 200,
    body: {
      success: true,
      message: "Panel staf akademik berhasil diakses",
      data: { userId: verif.klaim.sub, role: verif.klaim.role },
    },
  };
};

