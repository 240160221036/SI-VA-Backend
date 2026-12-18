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
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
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
    description: "UUID pelacakan request yang nilainya identik dengan field requestId pada body.",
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

const contohErrorValidasi = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Data mahasiswa tidak valid",
  details: ["nim wajib 4–20 karakter alfanumerik"],
  requestId: "123e4567-e89b-12d3-a456-426614174000",
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Sistem Informasi Akademik — Mahasiswa",
    version: "1.0.0",
    description:
      "Kontrak REST API OpenAPI 3.1 untuk pengelolaan data mahasiswa (Raihan Anugrah Pratama - 240160221036).",
  },
  servers: [{ url: "http://localhost:3014", description: "Server pengembangan lokal" }],
  tags: [
    { name: "Kesehatan", description: "Endpoint pemeriksaan status server & database" },
    { name: "Mahasiswa", description: "Operasi CRUD dan pencarian data mahasiswa" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status aplikasi dan database",
        operationId: "cekKesehatan",
        responses: {
          "200": responsJson("API dan database berjalan normal", {
            $ref: "#/components/schemas/ResponsHealth",
          }),
        },
      },
    },
    "/api/mahasiswa": {
      get: {
        tags: ["Mahasiswa"],
        summary: "Mengambil daftar mahasiswa dengan filter opsional",
        operationId: "daftarMahasiswa",
        parameters: [
          {
            name: "prodi",
            in: "query",
            required: false,
            description: "Filter program studi mahasiswa.",
            schema: { type: "string", minLength: 1 },
            example: "Sistem Informasi",
          },
          {
            name: "angkatan",
            in: "query",
            required: false,
            description: "Filter tahun angkatan (4 digit angka antara 2000–2100).",
            schema: { type: "string", pattern: "^\\d{4}$" },
            example: "2024",
          },
        ],
        responses: {
          "200": responsJson("Daftar mahasiswa berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsDaftarMahasiswa",
          }),
          "400": responsJson(
            "Parameter filter tidak valid",
            { $ref: "#/components/schemas/ResponsError" },
            contohErrorValidasi,
          ),
        },
      },
      post: {
        tags: ["Mahasiswa"],
        summary: "Menambahkan data mahasiswa baru",
        operationId: "tambahMahasiswa",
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
          "400": responsJson(
            "Input mahasiswa tidak valid",
            { $ref: "#/components/schemas/ResponsError" },
            contohErrorValidasi,
          ),
          "409": responsJson("NIM mahasiswa sudah terdaftar", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/mahasiswa/{nim}": {
      get: {
        tags: ["Mahasiswa"],
        summary: "Mengambil detail satu mahasiswa berdasarkan NIM",
        operationId: "detailMahasiswa",
        parameters: [
          {
            name: "nim",
            in: "path",
            required: true,
            description: "Nomor Induk Mahasiswa (4–20 karakter alfanumerik).",
            schema: { type: "string", minLength: 4, maxLength: 20 },
            example: "240160221036",
          },
        ],
        responses: {
          "200": responsJson("Detail mahasiswa berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsMahasiswa",
          }),
          "400": responsJson("Parameter nim tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Mahasiswa tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
      delete: {
        tags: ["Mahasiswa"],
        summary: "Menghapus mahasiswa berdasarkan NIM",
        operationId: "hapusMahasiswa",
        parameters: [
          {
            name: "nim",
            in: "path",
            required: true,
            description: "Nomor Induk Mahasiswa.",
            schema: { type: "string", minLength: 4, maxLength: 20 },
            example: "240160221036",
          },
        ],
        responses: {
          "204": { description: "Mahasiswa berhasil dihapus tanpa response body" },
          "400": responsJson("Parameter nim tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Mahasiswa tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
  },
  components: {
    schemas: {
      Mahasiswa: {
        type: "object",
        required: ["id", "nim", "nama", "prodi", "angkatan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nim: { type: "string", minLength: 4, maxLength: 20 },
          nama: { type: "string", minLength: 1, maxLength: 100 },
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
          nama: { type: "string", minLength: 1, maxLength: 100 },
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
      ResponsHealth: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "object",
            required: ["status"],
            properties: { status: { type: "string" } },
          },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "API sehat",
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
          message: "Daftar mahasiswa berhasil ditampilkan",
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
          message: "Detail mahasiswa berhasil ditampilkan",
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
            enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"],
          },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohErrorValidasi,
      },
    },
    responses: {},
  },
};

