/**
 * Pertemuan 14 — Latihan Individu: Evolusi Skema OpenAPI (Field Opsional, Status 429, INTERNAL, & DELETE)
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 */

export type SkemaLatihan = {
  type?: "object" | "array" | "string" | "integer" | "boolean";
  required?: string[];
  properties?: Record<string, SkemaLatihan>;
  items?: SkemaLatihan;
  enum?: unknown[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
};

export const skemaMahasiswaLatihan: SkemaLatihan = {
  type: "object",
  required: ["nim", "nama", "prodi", "angkatan"],
  properties: {
    nim: { type: "string", minLength: 4, maxLength: 20 },
    nama: { type: "string", minLength: 1, maxLength: 100 },
    prodi: { type: "string", minLength: 2, maxLength: 80 },
    angkatan: { type: "integer", minimum: 2000, maximum: 2100 },
    fakultas: { type: "string", minLength: 2, maxLength: 80 },
  },
};

export const skemaErrorLatihan: SkemaLatihan = {
  type: "object",
  required: ["success", "code", "message", "requestId"],
  properties: {
    success: { type: "boolean" },
    code: {
      type: "string",
      enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"],
    },
    message: { type: "string" },
    details: { type: "array", items: { type: "string" } },
    requestId: { type: "string" },
  },
};

export const validasiSederhana = (skema: SkemaLatihan, nilai: unknown): boolean => {
  if (skema.enum && !skema.enum.includes(nilai)) return false;
  if (skema.type === "string") {
    if (typeof nilai !== "string") return false;
    if (skema.minLength !== undefined && nilai.length < skema.minLength) return false;
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) return false;
    return true;
  }
  if (skema.type === "integer") {
    if (typeof nilai !== "number" || !Number.isSafeInteger(nilai)) return false;
    if (skema.minimum !== undefined && nilai < skema.minimum) return false;
    if (skema.maximum !== undefined && nilai > skema.maximum) return false;
    return true;
  }
  if (skema.type === "boolean") return typeof nilai === "boolean";
  if (skema.type === "array") {
    return Array.isArray(nilai) && (!skema.items || nilai.every((x) => validasiSederhana(skema.items!, x)));
  }
  if (skema.type === "object") {
    if (!nilai || typeof nilai !== "object" || Array.isArray(nilai)) return false;
    const rec = nilai as Record<string, unknown>;
    for (const reqKey of skema.required ?? []) {
      if (!Object.hasOwn(rec, reqKey)) return false;
    }
    for (const [k, sub] of Object.entries(skema.properties ?? {})) {
      if (Object.hasOwn(rec, k) && !validasiSederhana(sub, rec[k])) return false;
    }
    return true;
  }
  return true;
};

export const operasiDocsLatihan = {
  "post /api/mahasiswa": {
    responses: { "201": "Berhasil", "400": "Validasi gagal", "409": "Duplikat", "429": "Terlalu banyak request" },
  },
  "delete /api/mahasiswa/{nim}": {
    responses: { "204": "Berhasil dihapus tanpa body", "404": "Mahasiswa tidak ditemukan" },
  },
};

