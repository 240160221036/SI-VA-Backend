import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";

export type RequestBerId = Request & { requestId?: string };

export const beriRequestId: RequestHandler = (request, response, next) => {
  const id = randomUUID();
  (request as RequestBerId).requestId = id;
  response.setHeader("X-Request-Id", id);
  next();
};

