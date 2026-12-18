import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { getPrisma } from "../config/client.ts";
import { notFoundError } from "../errors/app-error.ts";
import type { RegisterValid } from "../validation/auth.validation.ts";

export type ProfilPublik = {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
};

const hitungDerivedKey = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (err, key) => (err ? reject(err) : resolve(Buffer.from(key))));
  });

const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const key = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
};

const verifikasiPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const [alg, saltHex, keyHex] = storedHash.split("$");
  if (alg !== "scrypt" || !saltHex || !keyHex) return false;
  const actual = await hitungDerivedKey(password, Buffer.from(saltHex, "hex"));
  const expected = Buffer.from(keyHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export const buatAkun = async (data: RegisterValid): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(data.password);
  return getPrisma().pengguna.create({
    data: {
      nim: data.nim,
      nama: data.nama,
      email: data.email,
      passwordHash,
      role: "mahasiswa",
    },
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
  });
};

export const autentikasi = async (email: string, password: string): Promise<ProfilPublik | null> => {
  const pengguna = await getPrisma().pengguna.findUnique({ where: { email } });
  if (!pengguna || !(await verifikasiPassword(password, pengguna.passwordHash))) {
    return null;
  }
  return {
    id: pengguna.id,
    nim: pengguna.nim,
    nama: pengguna.nama,
    email: pengguna.email,
    role: pengguna.role,
    createdAt: pengguna.createdAt,
  };
};

export const ambilProfilById = async (id: number): Promise<ProfilPublik> => {
  const profil = await getPrisma().pengguna.findUnique({
    where: { id },
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
  });
  if (!profil) throw notFoundError("Pengguna tidak ditemukan");
  return profil;
};

