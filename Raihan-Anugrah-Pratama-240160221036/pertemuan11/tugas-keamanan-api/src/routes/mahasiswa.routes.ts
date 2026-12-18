import { Router } from "express";
import {
  handlerCreateMahasiswa,
  handlerDaftarMahasiswa,
  handlerDeleteMahasiswa,
  handlerDetailMahasiswa,
  handlerPatchMahasiswa,
} from "../controller/mahasiswa.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import { validasiQueryMahasiswa } from "../middleware/validation.middleware.ts";

const mahasiswaRoutes = Router();

mahasiswaRoutes.get(
  "/",
  autentikasiWajib,
  periksaRole("admin", "dosen", "staf", "mahasiswa"),
  validasiQueryMahasiswa,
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
  periksaRole("admin", "staf", "dosen"),
  handlerCreateMahasiswa,
);
mahasiswaRoutes.patch(
  "/:nim",
  autentikasiWajib,
  periksaRole("admin", "staf", "dosen"),
  handlerPatchMahasiswa,
);
mahasiswaRoutes.delete(
  "/:nim",
  autentikasiWajib,
  periksaRole("admin", "staf"),
  handlerDeleteMahasiswa,
);

export { mahasiswaRoutes };

