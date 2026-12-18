import { Router } from "express";
import {
  handlerDaftarPengguna,
  handlerMe,
  handlerStaf,
} from "../controller/protected.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const protectedRoutes = Router();

protectedRoutes.get("/me", autentikasiWajib, handlerMe);
protectedRoutes.get("/staf", autentikasiWajib, periksaRole("staf", "admin"), handlerStaf);
protectedRoutes.get(
  "/pengguna",
  autentikasiWajib,
  periksaRole("dosen", "admin"),
  handlerDaftarPengguna,
);

export { protectedRoutes };

