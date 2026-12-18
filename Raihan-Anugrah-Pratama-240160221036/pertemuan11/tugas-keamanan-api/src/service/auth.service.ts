import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../config/client.ts";

const hitungDerivedKey = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (err, key) => (err ? reject(err) : resolve(Buffer.from(key))));
  });

const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const key = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
};

const verifikasiPassword = async (password: string, storedHash: string) => {
  const [alg, saltHex, keyHex] = storedHash.split("$");
  if (alg !== "scrypt" || !saltHex || !keyHex) return false;
  const actual = await hitungDerivedKey(password, Buffer.from(saltHex, "hex"));
  const expected = Buffer.from(keyHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export const buatAkun = async (data: { nim: string; nama: string; email: string; password: string }) => {
  const passwordHash = await hashPassword(data.password);
  return prisma.pengguna.create({
    data: { nim: data.nim, nama: data.nama, email: data.email, passwordHash, role: "mahasiswa" },
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
  });
};

export const cariPenggunaByEmailAtauNim = async (email: string, nim: string) =>
  prisma.pengguna.findFirst({ where: { OR: [{ email }, { nim }] }, select: { id: true } });

export const autentikasi = async (email: string, password: string) => {
  const u = await prisma.pengguna.findUnique({ where: { email } });
  if (!u || !(await verifikasiPassword(password, u.passwordHash))) return null;
  return { id: u.id, nim: u.nim, nama: u.nama, email: u.email, role: u.role, createdAt: u.createdAt };
};

