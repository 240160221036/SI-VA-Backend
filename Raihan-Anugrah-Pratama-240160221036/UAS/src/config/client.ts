import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../prisma/generated/client.ts";

let clientInstance: PrismaClient | undefined;

export const getPrisma = (): PrismaClient => {
  if (!clientInstance) {
    const dbUrl =
      typeof process.env.DATABASE_URL === "string" && process.env.DATABASE_URL.trim() !== ""
        ? process.env.DATABASE_URL.trim()
        : "file:./prisma/dev.db";
    const adapter = new PrismaBetterSqlite3({
      url: dbUrl,
    });
    clientInstance = new PrismaClient({ adapter });
  }
  return clientInstance;
};

