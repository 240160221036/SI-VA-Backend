import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { logger } from "../logger/logger.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { AppError, type KodeError } from "./app-error.ts";

type MuatanError = {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
};

const dariPrisma = (error: unknown): MuatanError | undefined => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return undefined;
  if (error.code === "P2002") {
    return {
      statusCode: 409,
      code: "CONFLICT",
      message: "Data dengan nilai unik tersebut sudah ada",
    };
  }
  if (error.code === "P2025") {
    return {
      statusCode: 404,
      code: "NOT_FOUND",
      message: "Resource tidak ditemukan",
    };
  }
  return undefined;
};

const petakan = (error: unknown): MuatanError => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }

  const prismaErr = dariPrisma(error);
  if (prismaErr) return prismaErr;

  if (typeof error === "object" && error !== null) {
    const errObj = error as { type?: string; status?: number };
    if (errObj.type === "entity.too.large" || errObj.status === 413) {
      return {
        statusCode: 413,
        code: "VALIDATION_ERROR",
        message: "Ukuran body request melebihi batas 100 KB",
      };
    }
    if (errObj.type === "entity.parse.failed" || error instanceof SyntaxError) {
      return {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        message: "Body JSON tidak valid",
      };
    }
  }

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
  };
};

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);

  const konteks = {
    requestId,
    statusCode: muatan.statusCode,
    code: muatan.code,
    ...(error instanceof Error ? { errorName: error.name } : {}),
  };

  if (muatan.statusCode >= 500) {
    logger.error("request gagal", {
      ...konteks,
      stack: error instanceof Error ? error.stack : undefined,
    });
  } else {
    logger.warn("request ditolak", konteks);
  }

  response.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};

