import { randomBytes } from "node:crypto";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "warn";
process.env.JWT_SECRET = process.env.JWT_SECRET || randomBytes(32).toString("hex");
process.env.CORS_ORIGIN = "http://localhost:5173";

const { app } = await import("../app.ts");
const { getPrisma } = await import("../src/config/client.ts");

export type HasilRequest = {
  status: number;
  headers: Headers;
  body: unknown;
};

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") {
    throw new Error("Alamat server tidak tersedia");
  }
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await getPrisma().$disconnect();
  await new Promise<void>((resolve, reject) => {
    server.close((galat) => {
      if (galat === undefined || galat === null) resolve();
      else reject(galat);
    });
  });
};

export const kirim = async (
  baseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<HasilRequest> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  return { status: response.status, headers: response.headers, body };
};

export const jsonReq = (
  method: "POST" | "PATCH",
  data: unknown,
  token?: string,
): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(data),
});

export const sebagaiObjek = (body: unknown): Record<string, unknown> => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Body bukan objek JSON");
  }
  return body as Record<string, unknown>;
};

export const bersihkanDb = async (): Promise<void> => {
  const prisma = getPrisma();
  await prisma.mahasiswa.deleteMany({});
  await prisma.pengguna.deleteMany({});
};

export const siapkanAkunDanToken = async (
  baseUrl: string,
  role: "mahasiswa" | "dosen" | "staf" | "admin",
  nim: string,
  email: string,
): Promise<string> => {
  await kirim(baseUrl, "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nim,
      nama: `Akun ${role}`,
      email,
      password: "PasswordAman123",
    }),
  });
  if (role !== "mahasiswa") {
    await getPrisma().pengguna.update({ where: { email }, data: { role } });
  }
  const login = await kirim(baseUrl, "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "PasswordAman123" }),
  });
  const data = sebagaiObjek(sebagaiObjek(login.body).data);
  return data.token as string;
};
