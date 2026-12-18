import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../prisma/generated/client.ts";
import { ambilKonfigurasi } from "./env.ts";

const adapter = new PrismaBetterSqlite3({
  url: ambilKonfigurasi().databaseUrl,
});

export const prisma = new PrismaClient({ adapter });

