import type { Response } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import * as authService from "../service/auth.service.ts";

export const handlerMe = async (
  request: RequestTerautentikasi,
  response: Response,
) => {
  const userId = request.klaim?.sub;
  if (!userId) {
    return response.status(401).json({ success: false, message: "Tidak terautentikasi" });
  }
  const profil = await authService.ambilProfilById(userId);
  if (!profil) {
    return response.status(404).json({ success: false, message: "Pengguna tidak ditemukan" });
  }
  return response.status(200).json({
    success: true,
    message: "Profil pengguna berhasil diambil",
    data: profil,
  });
};

export const handlerStaf = (
  request: RequestTerautentikasi,
  response: Response,
) => {
  return response.status(200).json({
    success: true,
    message: "Panel administrasi staf akademik",
    data: { userId: request.klaim?.sub, role: request.klaim?.role },
  });
};

export const handlerDaftarPengguna = async (
  _request: RequestTerautentikasi,
  response: Response,
) => {
  const pengguna = await authService.daftarPengguna();
  return response.status(200).json({
    success: true,
    message: "Daftar akun pengguna berhasil diambil",
    data: pengguna,
  });
};

