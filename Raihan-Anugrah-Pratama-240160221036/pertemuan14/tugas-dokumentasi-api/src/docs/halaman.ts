import type { DokumenOpenAPI, OperasiDokumen, ParameterDokumen } from "./openapi.ts";

const amankan = (nilai: string): string =>
  nilai
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const daftarParameter = (parameter: ParameterDokumen[]): string => [
  "<h3>Parameter</h3><ul>",
  ...parameter.map(
    (item) => `<li><code>${amankan(item.name)}</code> (${amankan(item.in)}): ${amankan(item.description)}</li>`,
  ),
  "</ul>",
].join("");

const daftarRespons = (operasi: OperasiDokumen): string => [
  "<h3>Response</h3><ul>",
  ...Object.entries(operasi.responses).map(
    ([status, resp]) => `<li><code>${amankan(status)}</code> ${amankan(resp.description)}</li>`,
  ),
  "</ul>",
].join("");

const bagianOperasi = (method: string, path: string, op: OperasiDokumen): string => [
  "<article>",
  `<h2>${amankan(method.toUpperCase())} ${amankan(path)}</h2>`,
  `<p>${amankan(op.summary)}</p>`,
  op.parameters ? daftarParameter(op.parameters) : "",
  op.requestBody?.content["application/json"]?.example
    ? `<h3>Request Body</h3><pre>${amankan(JSON.stringify(op.requestBody.content["application/json"].example, null, 2))}</pre>`
    : "",
  daftarRespons(op),
  "</article>",
].join("");

const methodDikenal = new Set(["get", "post", "put", "patch", "delete"]);

export const halamanDokumentasi = (dokumen: DokumenOpenAPI): string => {
  const bagian = Object.entries(dokumen.paths).flatMap(([path, ops]) =>
    Object.entries(ops)
      .filter(([m]) => methodDikenal.has(m))
      .map(([m, op]) => bagianOperasi(m, path, op)),
  );
  return [
    "<!doctype html><html lang='id'><head><meta charset='utf-8'>",
    `<title>${amankan(dokumen.info.title)}</title>`,
    "<style>body{font-family:system-ui,sans-serif;max-width:56rem;margin:2rem auto;padding:0 1rem;line-height:1.5}article{border-top:1px solid #ddd;padding:1rem 0}code,pre{background:#f4f4f4;padding:.2rem .4rem}pre{padding:.75rem;overflow:auto}</style>",
    `</head><body><h1>${amankan(dokumen.info.title)}</h1>`,
    `<p>Versi ${amankan(dokumen.info.version)} — Spesifikasi JSON: <a href="/openapi.json">/openapi.json</a></p>`,
    `<p>${amankan(dokumen.info.description)}</p>`,
    ...bagian,
    "</body></html>",
  ].join("\n");
};

