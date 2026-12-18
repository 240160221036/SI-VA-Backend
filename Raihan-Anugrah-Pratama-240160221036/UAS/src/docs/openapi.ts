import type { Skema } from "./skema.ts";

export type ParameterDokumen = {
  name: string;
  in: "path" | "query";
  required: boolean;
  description: string;
  schema: Skema;
  example?: string;
};

export type ResponsDokumen = {
  description: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: { "application/json": { schema: Skema; example?: unknown } };
};

export type OperasiDokumen = {
  tags: string[];
  summary: string;
  operationId: string;
  security?: Array<Record<string, string[]>>;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    content: { "application/json": { schema: Skema; example?: unknown } };
  };
  responses: Record<string, ResponsDokumen>;
};

export type DokumenOpenAPI = {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    securitySchemes: Record<string, unknown>;
    schemas: Record<string, Skema>;
  };
};

const contohMahasiswa = {
  id: 1,
  nim: "240160221036",
  nama: "Raihan Anugrah Pratama",
  prodi: "Sistem Informasi",
  angkatan: 2024,
  createdAt: "2026-12-17T00:00:00.000Z",
};

const headerRequestId = {
  "X-Request-Id": {
    description: "UUID pelacakan request yang nilainya sama dengan field requestId pada body.",
    schema: { type: "string", format: "uuid" } as Skema,
  },
};

const responsJson = (deskripsi: string, skema: Skema, contoh?: unknown): ResponsDokumen => ({
  description: deskripsi,
  headers: headerRequestId,
  content: {
    "application/json": {
      schema: skema,
      ...(contoh !== undefined ? { example: contoh } : {}),
    },
  },
});

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "SIAKAD API Manajemen Data Mahasiswa — Final Project UAS",
    version: "1.0.0",
    description:
      "REST API Sistem Informasi Akademik untuk pengelolaan data mahasiswa dengan autentikasi scrypt, otorisasi JWT RBAC, hardening keamanan, error handling terpusat, dan health checks.",
  },
  servers: [{ url: "http://localhost:3016", description: "Server lokal / production build" }],
  tags: [
    { name: "Kesehatan", description: "Endpoint liveness (/health) dan readiness (/ready)" },
    { name: "Auth", description: "Registrasi, login JWT, dan profil pengguna" },
    { name: "Mahasiswa", description: "Operasi CRUD dan pencarian data mahasiswa (terlindungi JWT + RBAC)" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Liveness probe — memeriksa proses aplikasi berjalan",
        operationId: "cekLiveness",
        responses: {
          "200": responsJson("Proses aplikasi berjalan normal", {
            $ref: "#/components/schemas/ResponsUmum",
          }),
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Kesehatan"],
        summary: "Readiness probe — memeriksa konfigurasi dan koneksi database SQLite",
        operationId: "cekReadiness",
        responses: {
          "200": responsJson("Instance siap menerima trafik", {
            $ref: "#/components/schemas/ResponsUmum",
          }),
          "503": responsJson("Database atau konfigurasi belum siap", {
            $ref: "#/components/schemas/ResponsUmum",
          }),
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Mendaftarkan akun pengguna baru (role dipaksa mahasiswa)",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterInput" },
              example: {
                nim: "240160221036",
                nama: "Raihan Anugrah Pratama",
                email: "raihan@siakad.local",
                password: "PasswordAman123",
              },
            },
          },
        },
        responses: {
          "201": responsJson("Registrasi berhasil", { $ref: "#/components/schemas/ResponsUmum" }),
          "400": responsJson("Data registrasi tidak valid", { $ref: "#/components/schemas/ResponsError" }),
          "409": responsJson("Email atau NIM sudah terdaftar", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Autentikasi pengguna dan menerbitkan JWT Access Token",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginInput" },
              example: { email: "admin@siakad.local", password: "PasswordAman123" },
            },
          },
        },
        responses: {
          "200": responsJson("Login berhasil dan token diterbitkan", { $ref: "#/components/schemas/ResponsUmum" }),
          "400": responsJson("Format login tidak valid", { $ref: "#/components/schemas/ResponsError" }),
          "401": responsJson("Email atau password salah", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Mengambil profil pengguna yang sedang terautentikasi",
        operationId: "profilSaya",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Profil pengguna berhasil diambil", { $ref: "#/components/schemas/ResponsUmum" }),
          "401": responsJson("Token tidak ada atau tidak valid", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
    "/api/mahasiswa": {
      get: {
        tags: ["Mahasiswa"],
        summary: "Menampilkan daftar mahasiswa dengan filter opsional (semua role)",
        operationId: "daftarMahasiswa",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "prodi",
            in: "query",
            required: false,
            description: "Filter program studi mahasiswa",
            schema: { type: "string", minLength: 1 },
            example: "Sistem Informasi",
          },
          {
            name: "angkatan",
            in: "query",
            required: false,
            description: "Filter tahun angkatan (4 digit angka)",
            schema: { type: "string", pattern: "^\\d{4}$" },
            example: "2024",
          },
        ],
        responses: {
          "200": responsJson("Daftar mahasiswa berhasil diambil", {
            $ref: "#/components/schemas/ResponsDaftarMahasiswa",
          }),
          "400": responsJson("Parameter filter tidak valid", { $ref: "#/components/schemas/ResponsError" }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      post: {
        tags: ["Mahasiswa"],
        summary: "Menambahkan mahasiswa baru (role: admin, dosen, staf)",
        operationId: "tambahMahasiswa",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/MahasiswaBaru" },
              example: {
                nim: "240160221036",
                nama: "Raihan Anugrah Pratama",
                prodi: "Sistem Informasi",
                angkatan: 2024,
              },
            },
          },
        },
        responses: {
          "201": responsJson("Mahasiswa berhasil ditambahkan", {
            $ref: "#/components/schemas/ResponsMahasiswa",
          }),
          "400": responsJson("Input mahasiswa tidak valid", { $ref: "#/components/schemas/ResponsError" }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Role tidak memiliki izin", { $ref: "#/components/schemas/ResponsError" }),
          "409": responsJson("NIM mahasiswa sudah terdaftar", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
    "/api/mahasiswa/{nim}": {
      get: {
        tags: ["Mahasiswa"],
        summary: "Mengambil detail satu mahasiswa berdasarkan NIM",
        operationId: "detailMahasiswa",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "nim",
            in: "path",
            required: true,
            description: "NIM mahasiswa (4–20 karakter alfanumerik)",
            schema: { type: "string", minLength: 4, maxLength: 20 },
            example: "240160221036",
          },
        ],
        responses: {
          "200": responsJson("Detail mahasiswa berhasil diambil", {
            $ref: "#/components/schemas/ResponsMahasiswa",
          }),
          "400": responsJson("Parameter nim tidak valid", { $ref: "#/components/schemas/ResponsError" }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "404": responsJson("Mahasiswa tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      patch: {
        tags: ["Mahasiswa"],
        summary: "Memperbarui sebagian data mahasiswa (role: admin, dosen, staf)",
        operationId: "perbaruiMahasiswa",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "nim",
            in: "path",
            required: true,
            description: "NIM mahasiswa",
            schema: { type: "string", minLength: 4, maxLength: 20 },
            example: "240160221036",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/MahasiswaPatch" },
              example: { prodi: "Sistem Informasi (SI-VA)" },
            },
          },
        },
        responses: {
          "200": responsJson("Data mahasiswa berhasil diperbarui", {
            $ref: "#/components/schemas/ResponsMahasiswa",
          }),
          "400": responsJson("Input perubahan tidak valid", { $ref: "#/components/schemas/ResponsError" }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Role tidak memiliki izin", { $ref: "#/components/schemas/ResponsError" }),
          "404": responsJson("Mahasiswa tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      delete: {
        tags: ["Mahasiswa"],
        summary: "Menghapus mahasiswa berdasarkan NIM (role: admin, staf)",
        operationId: "hapusMahasiswa",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "nim",
            in: "path",
            required: true,
            description: "NIM mahasiswa",
            schema: { type: "string", minLength: 4, maxLength: 20 },
            example: "240160221036",
          },
        ],
        responses: {
          "204": { description: "Mahasiswa berhasil dihapus tanpa body" },
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Role tidak memiliki izin", { $ref: "#/components/schemas/ResponsError" }),
          "404": responsJson("Mahasiswa tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      RegisterInput: {
        type: "object",
        required: ["nim", "nama", "email", "password"],
        properties: {
          nim: { type: "string", minLength: 4, maxLength: 20 },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8, maxLength: 128 },
        },
        example: {
          nim: "240160221036",
          nama: "Raihan Anugrah Pratama",
          email: "raihan@siakad.local",
          password: "PasswordAman123",
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1 },
        },
        example: { email: "admin@siakad.local", password: "PasswordAman123" },
      },
      Mahasiswa: {
        type: "object",
        required: ["id", "nim", "nama", "prodi", "angkatan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nim: { type: "string", minLength: 4, maxLength: 20 },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          prodi: { type: "string", minLength: 2, maxLength: 80 },
          angkatan: { type: "integer", minimum: 2000, maximum: 2100 },
          createdAt: { type: "string", format: "date-time" },
        },
        example: contohMahasiswa,
      },
      MahasiswaBaru: {
        type: "object",
        required: ["nim", "nama", "prodi", "angkatan"],
        properties: {
          nim: { type: "string", minLength: 4, maxLength: 20 },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          prodi: { type: "string", minLength: 2, maxLength: 80 },
          angkatan: { type: "integer", minimum: 2000, maximum: 2100 },
        },
        example: {
          nim: "240160221036",
          nama: "Raihan Anugrah Pratama",
          prodi: "Sistem Informasi",
          angkatan: 2024,
        },
      },
      MahasiswaPatch: {
        type: "object",
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 100 },
          prodi: { type: "string", minLength: 2, maxLength: 80 },
          angkatan: { type: "integer", minimum: 2000, maximum: 2100 },
        },
        example: { prodi: "Sistem Informasi (SI-VA)" },
      },
      ResponsUmum: {
        type: "object",
        required: ["success", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object" },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          data: { status: "up" },
          requestId: "123e4567-e89b-12d3-a456-426614174000",
        },
      },
      ResponsDaftarMahasiswa: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Mahasiswa" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Daftar mahasiswa berhasil diambil",
          data: [contohMahasiswa],
          requestId: "123e4567-e89b-12d3-a456-426614174000",
        },
      },
      ResponsMahasiswa: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Mahasiswa" },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Detail mahasiswa berhasil diambil",
          data: contohMahasiswa,
          requestId: "123e4567-e89b-12d3-a456-426614174000",
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          code: {
            type: "string",
            enum: ["VALIDATION_ERROR", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "INTERNAL"],
          },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Data mahasiswa tidak valid",
          details: ["nim wajib 4–20 karakter alfanumerik"],
          requestId: "123e4567-e89b-12d3-a456-426614174000",
        },
      },
    },
  },
};

