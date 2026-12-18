import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { getPrisma } from "../src/config/client.ts";

process.env.NODE_ENV = "test";

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port gagal didapat");
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await getPrisma().$disconnect();
  await new Promise<void>((resolve) => server.close(() => resolve()));
};

