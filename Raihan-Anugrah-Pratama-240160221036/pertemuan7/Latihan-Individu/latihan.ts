/**
 * Pertemuan 7 — Latihan Individu: Rework Resource Pengguna dengan Pola Lapis
 * Mahasiswa: Raihan Anugrah Pratama (240160221036)
 *
 * Implementasi lengkap TODO 1, TODO 2, TODO 3, dan TODO 4.
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";

// ------------------------------------------------------------------
// SERVICE — operasi data pengguna (memusatkan query Prisma)
// ------------------------------------------------------------------

/**
 * Mengambil daftar pengguna dengan filter nim opsional.
 * TODO 1: Implementasi menggunakan prisma.pengguna.findMany
 */
export const ambilDaftarPengguna = async (nim?: string) => {
  return prisma.pengguna.findMany({
    where: {
      ...(nim !== undefined && nim.trim() !== "" ? { nim: nim.trim() } : {}),
    },
    orderBy: {
      id: "asc",
    },
  });
};

/**
 * Mencari satu pengguna berdasarkan NIM.
 */
export const ambilPenggunaByNim = async (nim: string) => {
  return prisma.pengguna.findUnique({
    where: { nim },
  });
};

/**
 * Membuat pengguna baru.
 * TODO 2: Implementasi menggunakan prisma.pengguna.create
 */
export const buatPengguna = async (data: {
  nim: string;
  nama: string;
  email: string;
  role?: string;
}) => {
  return prisma.pengguna.create({
    data: {
      nim: data.nim,
      nama: data.nama,
      email: data.email,
      role: data.role ?? "mahasiswa",
    },
  });
};

/**
 * Menghapus pengguna berdasarkan NIM.
 */
export const hapusPenggunaByNim = async (nim: string) => {
  return prisma.pengguna.delete({
    where: { nim },
  });
};

// ------------------------------------------------------------------
// CONTROLLER HELPER — Validasi input & normalisasi
// ------------------------------------------------------------------

const validasiInputPengguna = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nim, nama, email, role } = body;

  if (typeof nim !== "string" || nim.trim() === "") {
    errors.push("Field 'nim' wajib diisi dan harus berupa string");
  }

  if (typeof nama !== "string" || nama.trim() === "") {
    errors.push("Field 'nama' wajib diisi dan harus berupa string");
  }

  if (typeof email !== "string" || email.trim() === "") {
    errors.push("Field 'email' wajib diisi dan harus berupa string");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push("Format field 'email' tidak valid");
  }

  if (role !== undefined && (typeof role !== "string" || role.trim() === "")) {
    errors.push("Field 'role', bila dikirim, harus berupa string tidak kosong");
  }

  return errors;
};

// ------------------------------------------------------------------
// ROUTE — kelompokkan endpoint pengguna dalam satu router
// ------------------------------------------------------------------

export const penggunaRoutes = express.Router();

/**
 * GET /pengguna — Ambil seluruh daftar pengguna atau filter berdasarkan query nim
 * TODO 1 Handler
 */
penggunaRoutes.get("/", async (request: Request, response: Response) => {
  try {
    const nimRaw = request.query.nim;
    const nimFilter = typeof nimRaw === "string" ? nimRaw : undefined;
    const data = await ambilDaftarPengguna(nimFilter);
    return response.status(200).json({
      success: true,
      message: "Daftar pengguna berhasil diambil",
      data,
    });
  } catch (error) {
    return response.status(500).json({
      success: false,
      message: "Terjadi kesalahan internal server",
    });
  }
});

/**
 * GET /pengguna/:nim — Detail satu pengguna berdasarkan NIM
 */
penggunaRoutes.get("/:nim", async (request: Request, response: Response) => {
  try {
    const { nim } = request.params;
    if (typeof nim !== "string" || nim.trim() === "") {
      return response.status(400).json({
        success: false,
        message: "Parameter nim tidak valid",
      });
    }

    const pengguna = await ambilPenggunaByNim(nim.trim());
    if (!pengguna) {
      return response.status(404).json({
        success: false,
        message: `Pengguna dengan NIM ${nim} tidak ditemukan`,
      });
    }

    return response.status(200).json({
      success: true,
      message: "Detail pengguna berhasil diambil",
      data: pengguna,
    });
  } catch (error) {
    return response.status(500).json({
      success: false,
      message: "Terjadi kesalahan internal server",
    });
  }
});

/**
 * POST /pengguna — Membuat pengguna baru
 * TODO 3: Implementasi endpoint POST /pengguna dengan validasi input dan status 201
 */
penggunaRoutes.post("/", async (request: Request, response: Response) => {
  try {
    const body = (request.body ?? {}) as Record<string, unknown>;
    const errors = validasiInputPengguna(body);

    if (errors.length > 0) {
      return response.status(400).json({
        success: false,
        message: "Validasi gagal: Data pengguna tidak valid",
        details: errors,
      });
    }

    const nim = (body.nim as string).trim();
    const nama = (body.nama as string).trim();
    const email = (body.email as string).trim().toLowerCase();
    const role = typeof body.role === "string" ? body.role.trim() : "mahasiswa";

    // Periksa apakah NIM atau Email sudah terdaftar
    const adaNim = await ambilPenggunaByNim(nim);
    if (adaNim) {
      return response.status(409).json({
        success: false,
        message: `Pengguna dengan NIM ${nim} sudah terdaftar`,
      });
    }

    const baru = await buatPengguna({ nim, nama, email, role });
    return response.status(201).json({
      success: true,
      message: "Pengguna berhasil dibuat",
      data: baru,
    });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return response.status(409).json({
        success: false,
        message: "NIM atau Email sudah terdaftar",
      });
    }
    return response.status(500).json({
      success: false,
      message: "Terjadi kesalahan internal server",
    });
  }
});

/**
 * DELETE /pengguna/:nim — Menghapus pengguna berdasarkan NIM
 * TODO 4: Implementasi endpoint DELETE /pengguna/:nim dengan status 204 dan 404
 */
penggunaRoutes.delete("/:nim", async (request: Request, response: Response) => {
  try {
    const { nim } = request.params;
    if (typeof nim !== "string" || nim.trim() === "") {
      return response.status(400).json({
        success: false,
        message: "Parameter nim tidak valid",
      });
    }

    const pengguna = await ambilPenggunaByNim(nim.trim());
    if (!pengguna) {
      return response.status(404).json({
        success: false,
        message: `Pengguna dengan NIM ${nim} tidak ditemukan`,
      });
    }

    await hapusPenggunaByNim(nim.trim());
    // 204 No Content bila sukses
    return response.status(204).send();
  } catch (error) {
    return response.status(500).json({
      success: false,
      message: "Terjadi kesalahan internal server",
    });
  }
});

// ------------------------------------------------------------------
// APP — Express configuration
// ------------------------------------------------------------------

export const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "API Latihan Pengguna — Pertemuan 7",
    data: {
      mahasiswa: "Raihan Anugrah Pratama",
      nim: "240160221036",
      resource: "pengguna",
      endpoints: [
        "GET /pengguna",
        "GET /pengguna?nim=:nim",
        "GET /pengguna/:nim",
        "POST /pengguna",
        "DELETE /pengguna/:nim",
      ],
    },
  });
});

app.use("/pengguna", penggunaRoutes);

const port = Number(process.env.PORT_LATIHAN ?? 3009);

if (process.env.NODE_ENV !== "test" && !process.env.TEST_MODE) {
  const server = app.listen(port, () => {
    console.log(`API Latihan Pengguna berjalan di http://localhost:${port}`);
  });

  const shutdown = async () => {
    await prisma.$disconnect();
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

