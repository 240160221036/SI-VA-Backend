import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../prisma/generated/client.ts";
import { ambilKonfigurasi } from "./env.ts";

let clientInstance: PrismaClient | undefined;

export const getPrisma = (): PrismaClient => {
  if (!clientInstance) {
    const adapter = new PrismaBetterSqlite3({
      url: ambilKonfigurasi().databaseUrl,
    });
    clientInstance = new PrismaClient({ adapter });
  }
  return clientInstance;
};

