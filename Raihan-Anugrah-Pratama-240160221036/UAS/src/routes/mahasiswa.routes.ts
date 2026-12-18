import { Router } from "express";
import {
  handlerCreateMahasiswa,
  handlerDaftarMahasiswa,
  handlerDeleteMahasiswa,
  handlerDetailMahasiswa,
  handlerPatchMahasiswa,
} from "../controller/mahasiswa.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const mahasiswaRoutes = Router();

mahasiswaRoutes.get(
  "/",
  autentikasiWajib,
  periksaRole("admin", "dosen", "staf", "mahasiswa"),
  handlerDaftarMahasiswa,
);
mahasiswaRoutes.get(
  "/:nim",
  autentikasiWajib,
  periksaRole("admin", "dosen", "staf", "mahasiswa"),
  handlerDetailMahasiswa,
);
mahasiswaRoutes.post(
  "/",
  autentikasiWajib,
  periksaRole("admin", "dosen", "staf"),
  handlerCreateMahasiswa,
);
mahasiswaRoutes.patch(
  "/:nim",
  autentikasiWajib,
  periksaRole("admin", "dosen", "staf"),
  handlerPatchMahasiswa,
);
mahasiswaRoutes.delete(
  "/:nim",
  autentikasiWajib,
  periksaRole("admin", "staf"),
  handlerDeleteMahasiswa,
);

export { mahasiswaRoutes };

