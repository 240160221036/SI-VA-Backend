import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

export const notFoundMiddleware: RequestHandler = (request, _response, next) => {
  next(notFoundError(`Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`));
};

