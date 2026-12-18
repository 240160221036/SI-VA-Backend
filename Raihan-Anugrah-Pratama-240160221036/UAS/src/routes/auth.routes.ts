import { Router } from "express";
import { handlerLogin, handlerMe, handlerRegister } from "../controller/auth.controller.ts";
import { autentikasiWajib } from "../middleware/auth.middleware.ts";

const authRoutes = Router();
authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);
authRoutes.get("/me", autentikasiWajib, handlerMe);

export { authRoutes };

