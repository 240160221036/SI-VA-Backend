import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../config/client.ts";

export type DataRegister = {
  nim: string;
  nama: string;
  email: string;
  password: string;
};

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
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) return reject(error);
      resolve(Buffer.from(key));
    });
  });

const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

const verifikasiPassword = async (
  password: string,
  storedHash: string,
): Promise<boolean> => {
  const [algorithm, saltHex, keyHex] = storedHash.split("$");
  if (algorithm !== "scrypt" || !saltHex || !keyHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await hitungDerivedKey(password, salt);
  return actualKey.length === expectedKey.length && timingSafeEqual(actualKey, expectedKey);
};

export const buatAkun = async ({
  nim,
  nama,
  email,
  password,
}: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);
  return prisma.pengguna.create({
    data: { nim, nama, email, passwordHash, role: "mahasiswa" },
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
  });
};

export const cariPenggunaByEmailAtauNim = async (email: string, nim: string) =>
  prisma.pengguna.findFirst({
    where: { OR: [{ email }, { nim }] },
    select: { id: true, email: true, nim: true },
  });

export const autentikasi = async (
  email: string,
  password: string,
): Promise<ProfilPublik | null> => {
  const pengguna = await prisma.pengguna.findUnique({ where: { email } });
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

export const ambilProfilById = async (id: number): Promise<ProfilPublik | null> =>
  prisma.pengguna.findUnique({
    where: { id },
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
  });

export const daftarPengguna = async (): Promise<ProfilPublik[]> =>
  prisma.pengguna.findMany({
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
    orderBy: { id: "asc" },
  });

