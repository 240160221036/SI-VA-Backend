import { validationError } from "../errors/app-error.ts";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^[A-Za-z0-9-]{4,20}$/;

export type RegisterValid = {
  nim: string;
  nama: string;
  email: string;
  password: string;
};

export type LoginValid = {
  email: string;
  password: string;
};

export const validasiRegister = (body: unknown): RegisterValid => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  const rec = body as Record<string, unknown>;
  const errors: string[] = [];

  if (rec.role !== undefined) {
    errors.push("Field role tidak diperbolehkan melalui registrasi publik");
  }
  const nim = typeof rec.nim === "string" ? rec.nim.trim() : "";
  const nama = typeof rec.nama === "string" ? rec.nama.trim() : "";
  const email = typeof rec.email === "string" ? rec.email.trim().toLowerCase() : "";
  const password = typeof rec.password === "string" ? rec.password : "";

  if (!NIM_REGEX.test(nim)) errors.push("nim wajib 4–20 karakter alfanumerik");
  if (nama.length < 2 || nama.length > 100) errors.push("nama wajib 2–100 karakter");
  if (!EMAIL_REGEX.test(email) || email.length > 120) errors.push("email wajib berformat valid");
  if (password.length < 8 || password.length > 128) errors.push("password wajib 8–128 karakter");

  if (errors.length > 0) throw validationError(errors, "Data registrasi tidak valid");
  return { nim, nama, email, password };
};

export const validasiLogin = (body: unknown): LoginValid => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  const rec = body as Record<string, unknown>;
  const errors: string[] = [];

  const email = typeof rec.email === "string" ? rec.email.trim().toLowerCase() : "";
  const password = typeof rec.password === "string" ? rec.password : "";

  if (!EMAIL_REGEX.test(email)) errors.push("email wajib berformat valid");
  if (password.length === 0) errors.push("password wajib diisi");

  if (errors.length > 0) throw validationError(errors, "Data login tidak valid");
  return { email, password };
};

