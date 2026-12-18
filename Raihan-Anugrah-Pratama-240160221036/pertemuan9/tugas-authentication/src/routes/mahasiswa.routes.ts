import { Router } from "express";
import {
  handlerCreateMahasiswa,
  handlerDaftarMahasiswa,
  handlerDeleteMahasiswa,
  handlerDetailMahasiswa,
  handlerPatchMahasiswa,
} from "../controller/mahasiswa.controller.ts";

const mahasiswaRoutes = Router();

mahasiswaRoutes.get("/", handlerDaftarMahasiswa);
mahasiswaRoutes.get("/:nim", handlerDetailMahasiswa);
mahasiswaRoutes.post("/", handlerCreateMahasiswa);
mahasiswaRoutes.patch("/:nim", handlerPatchMahasiswa);
mahasiswaRoutes.delete("/:nim", handlerDeleteMahasiswa);

export { mahasiswaRoutes };

