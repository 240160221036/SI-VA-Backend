import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { AppError, type KodeError } from "./app-error.ts";

type Muatan = { statusCode: number; code: KodeError; message: string; details?: unknown };

const petakan = (error: unknown): Muatan => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return { statusCode: 409, code: "CONFLICT", message: "NIM mahasiswa sudah terdaftar" };
    }
    if (error.code === "P2025") {
      return { statusCode: 404, code: "NOT_FOUND", message: "Mahasiswa tidak ditemukan" };
    }
  }
  if (typeof error === "object" && error !== null) {
    const obj = error as { type?: string; status?: number };
    if (obj.type === "entity.parse.failed" || error instanceof SyntaxError) {
      return { statusCode: 400, code: "VALIDATION_ERROR", message: "Body JSON tidak valid" };
    }
  }
  return { statusCode: 500, code: "INTERNAL", message: "Terjadi kesalahan pada server" };
};

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);
  response.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};

