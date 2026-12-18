/**
 * Pertemuan 14 — Demo Integrasi Client Berbasis Kontrak OpenAPI 3.1
 * Memeriksa status dan skema OpenAPI sebelum memakai data dari response.
 */

import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema } from "./src/docs/skema.ts";

const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";

const pathKontrak = (urlPath: string): string => urlPath.split("?")[0] ?? urlPath;

const templatePath = (urlPath: string): string | undefined => {
  const unsur = pathKontrak(urlPath).split("/");
  return Object.keys(dokumenOpenAPI.paths).find((tmpl) => {
    const pola = tmpl.split("/");
    return (
      pola.length === unsur.length &&
      pola.every((bagian, idx) => bagian.startsWith("{") || bagian === unsur[idx])
    );
  });
};

export const panggilDenganKontrak = async (
  method: "get" | "post" | "delete",
  urlPath: string,
  body?: unknown,
) => {
  const tmpl = templatePath(urlPath);
  if (!tmpl) throw new Error(`Path ${urlPath} tidak terdokumentasi di OpenAPI`);
  const operasi = dokumenOpenAPI.paths[tmpl]?.[method];
  if (!operasi) throw new Error(`Method ${method.toUpperCase()} ${tmpl} tidak terdokumentasi`);

  const response = await fetch(`${baseUrl}${urlPath}`, {
    method: method.toUpperCase(),
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const teks = await response.text();
  const payload = teks ? (JSON.parse(teks) as unknown) : undefined;
  const specResp = operasi.responses[String(response.status)];
  if (!specResp) {
    throw new Error(`Status ${response.status} pada ${method.toUpperCase()} ${tmpl} tidak sesuai kontrak`);
  }

  const schema = specResp.content?.["application/json"]?.schema;
  if (schema && !cocokSkema(schema, payload, dokumenOpenAPI.components.schemas)) {
    throw new Error(`Body response ${response.status} pada ${tmpl} melanggar skema OpenAPI`);
  }
  return { status: response.status, payload };
};

if (import.meta.main) {
  console.log("=== DEMO INTEGRASI CLIENT BERBASIS KONTRAK OPENAPI ===");
  const rHealth = await panggilDenganKontrak("get", "/health");
  console.log("[1] GET /health ->", rHealth.status);

  const nimDemo = "240160229014";
  await fetch(`${baseUrl}/api/mahasiswa/${nimDemo}`, { method: "DELETE" });

  const rCreate = await panggilDenganKontrak("post", "/api/mahasiswa", {
    nim: nimDemo,
    nama: "Raihan Anugrah Pratama",
    prodi: "Sistem Informasi",
    angkatan: 2024,
  });
  console.log("[2] POST /api/mahasiswa ->", rCreate.status);

  const rList = await panggilDenganKontrak("get", "/api/mahasiswa?angkatan=2024");
  console.log("[3] GET /api/mahasiswa?angkatan=2024 ->", rList.status);

  const rDetail = await panggilDenganKontrak("get", `/api/mahasiswa/${nimDemo}`);
  console.log("[4] GET /api/mahasiswa/:nim ->", rDetail.status);

  const rErr = await panggilDenganKontrak("post", "/api/mahasiswa", { nim: "" });
  console.log("[5] POST /api/mahasiswa invalid ->", rErr.status);

  const rDel = await panggilDenganKontrak("delete", `/api/mahasiswa/${nimDemo}`);
  console.log("[6] DELETE /api/mahasiswa/:nim ->", rDel.status);

  console.log("SEMUA PANGGILAN SESUAI KONTRAK OPENAPI 3.1");
}

