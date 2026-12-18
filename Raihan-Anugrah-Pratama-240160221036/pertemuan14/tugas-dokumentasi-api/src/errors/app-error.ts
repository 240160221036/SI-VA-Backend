export type KodeError = "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;

  constructor(pesan: string, statusCode: number, code: KodeError, details?: unknown) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (details: unknown, pesan = "Data tidak valid") =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);

export const notFoundError = (pesan = "Resource tidak ditemukan") =>
  new AppError(pesan, 404, "NOT_FOUND");

