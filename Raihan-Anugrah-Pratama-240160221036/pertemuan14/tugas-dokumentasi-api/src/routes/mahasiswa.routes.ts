import { Router } from "express";
import {
  handlerCreateMahasiswa,
  handlerDaftarMahasiswa,
  handlerDeleteMahasiswa,
  handlerDetailMahasiswa,
} from "../controller/mahasiswa.controller.ts";

const mahasiswaRoutes = Router();
mahasiswaRoutes.get("/", handlerDaftarMahasiswa);
mahasiswaRoutes.get("/:nim", handlerDetailMahasiswa);
mahasiswaRoutes.post("/", handlerCreateMahasiswa);
mahasiswaRoutes.delete("/:nim", handlerDeleteMahasiswa);

export { mahasiswaRoutes };

