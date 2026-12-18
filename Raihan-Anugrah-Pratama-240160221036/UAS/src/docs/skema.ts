export type Skema = {
  $ref?: string;
  type?: "object" | "array" | "string" | "number" | "integer" | "boolean" | "null";
  description?: string;
  format?: string;
  required?: string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  enum?: unknown[];
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  example?: unknown;
};

export type DaftarSkema = Record<string, Skema>;

const selesaikanRef = (skema: Skema, daftar: DaftarSkema): Skema => {
  if (skema.$ref === undefined) return skema;
  const nama = skema.$ref.split("/").at(-1);
  if (!nama || !daftar[nama]) throw new Error(`Skema ${nama ?? ""} tidak ditemukan`);
  return daftar[nama];
};

const cocokObjek = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (nilai === null || typeof nilai !== "object" || Array.isArray(nilai)) return false;
  const record = nilai as Record<string, unknown>;
  if (!(skema.required ?? []).every((k) => Object.hasOwn(record, k))) return false;
  return Object.entries(skema.properties ?? {}).every(
    ([k, sub]) => !Object.hasOwn(record, k) || cocokSkema(sub, record[k], daftar),
  );
};

const cocokLarik = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (!Array.isArray(nilai)) return false;
  return !skema.items || nilai.every((el) => cocokSkema(skema.items!, el, daftar));
};

const cocokJenis = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  switch (skema.type) {
    case "object": return cocokObjek(skema, nilai, daftar);
    case "array": return cocokLarik(skema, nilai, daftar);
    case "string": return typeof nilai === "string";
    case "number": return typeof nilai === "number" && Number.isFinite(nilai);
    case "integer": return typeof nilai === "number" && Number.isSafeInteger(nilai);
    case "boolean": return typeof nilai === "boolean";
    case "null": return nilai === null;
    default: return true;
  }
};

export const cocokSkema = (skema: Skema, nilai: unknown, daftar: DaftarSkema = {}): boolean => {
  const aktif = selesaikanRef(skema, daftar);
  if (!cocokJenis(aktif, nilai, daftar)) return false;
  if (aktif.enum !== undefined && !aktif.enum.includes(nilai)) return false;
  if (typeof nilai === "number") {
    if (aktif.minimum !== undefined && nilai < aktif.minimum) return false;
    if (aktif.maximum !== undefined && nilai > aktif.maximum) return false;
  }
  if (typeof nilai === "string") {
    if (aktif.minLength !== undefined && nilai.length < aktif.minLength) return false;
    if (aktif.maxLength !== undefined && nilai.length > aktif.maxLength) return false;
  }
  return true;
};

