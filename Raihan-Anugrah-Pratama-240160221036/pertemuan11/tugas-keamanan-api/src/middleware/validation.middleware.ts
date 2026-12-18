import type { NextFunction, Request, Response } from "express";

export const validasiQueryMahasiswa = (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  const { prodi, angkatan } = request.query;
  const errors: string[] = [];

  if (prodi !== undefined) {
    if (typeof prodi !== "string" || prodi.trim() === "" || prodi.trim().length > 80) {
      errors.push("Query prodi harus berupa teks 1–80 karakter");
    }
  }

  if (angkatan !== undefined) {
    if (typeof angkatan !== "string" || !/^\d{4}$/.test(angkatan)) {
      errors.push("Query angkatan harus berupa 4 digit bilangan bulat");
    } else {
      const tahun = Number(angkatan);
      if (!Number.isSafeInteger(tahun) || tahun < 2000 || tahun > 2100) {
        errors.push("Query angkatan harus berada pada rentang 2000–2100");
      }
    }
  }

  if (errors.length > 0) {
    return response.status(400).json({
      success: false,
      message: "Parameter query tidak valid",
      details: errors,
    });
  }

  next();
};

