import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../config/client.ts";

const ambilSecret = (): string =>
  process.env.JWT_SECRET && Buffer.byteLength(process.env.JWT_SECRET) >= 32
    ? process.env.JWT_SECRET
    : "default-testing-secret-pertemuan-13-min-32-bytes";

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

export const autentikasi = async (email: string, password: string) => {
  const u = await prisma.pengguna.findUnique({ where: { email } });
  if (!u || !(await verifikasiPassword(password, u.passwordHash))) return null;
  const token = jwt.sign({ sub: u.id, role: u.role }, ambilSecret(), {
    algorithm: "HS256",
    expiresIn: "15m",
  });
  return {
    token,
    pengguna: { id: u.id, nim: u.nim, nama: u.nama, email: u.email, role: u.role },
  };
};

export const verifikasiTokenJwt = (token: string): { sub: number; role: string } | null => {
  try {
    const res = jwt.verify(token, ambilSecret(), { algorithms: ["HS256"] });
    if (typeof res === "string" || typeof res.sub !== "number" || typeof res.role !== "string") {
      return null;
    }
    return { sub: res.sub, role: res.role };
  } catch {
    return null;
  }
};

