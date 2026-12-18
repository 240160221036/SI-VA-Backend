import "dotenv/config";
import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { getPrisma } from "../src/config/client.ts";

const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (err, key) => (err ? reject(err) : resolve(Buffer.from(key))));
  });
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

async function main() {
  const prisma = getPrisma();
  const defaultPassword = process.env.SEED_DEMO_PASSWORD ?? "Akademik2026!";
  const passwordHash = await hashPassword(defaultPassword);

  const penggunaAwal = [
    {
      nim: "ADM001",
      nama: "Administrator Akademik",
      email: "admin@siakad.local",
      role: "admin",
    },
    {
      nim: "DSN001",
      nama: "Dosen Pengampu",
      email: "dosen@siakad.local",
      role: "dosen",
    },
    {
      nim: "STF001",
      nama: "Staf Tata Usaha",
      email: "staf@siakad.local",
      role: "staf",
    },
    {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      email: "raihan@siakad.local",
      role: "mahasiswa",
    },
  ];

  for (const akun of penggunaAwal) {
    await prisma.pengguna.upsert({
      where: { email: akun.email },
      update: { nama: akun.nama, role: akun.role },
      create: { ...akun, passwordHash },
    });
  }

  const mahasiswaAwal = [
    {
      nim: "240160221036",
      nama: "Raihan Anugrah Pratama",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    },
    {
      nim: "240160221057",
      nama: "Sarah Azkiya",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    },
    {
      nim: "240160221048",
      nama: "Yosep Adipura Herdi",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    },
  ];

  for (const mhs of mahasiswaAwal) {
    await prisma.mahasiswa.upsert({
      where: { nim: mhs.nim },
      update: { nama: mhs.nama, prodi: mhs.prodi, angkatan: mhs.angkatan },
      create: mhs,
    });
  }

  console.log("Seed database SIAKAD berhasil dijalankan (4 pengguna, 3 mahasiswa).");
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("Seed gagal:", err);
  process.exit(1);
});

