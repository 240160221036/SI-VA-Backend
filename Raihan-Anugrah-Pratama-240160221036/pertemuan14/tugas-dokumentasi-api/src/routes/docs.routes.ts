import { Router } from "express";
import { halamanDokumentasi } from "../docs/halaman.ts";
import { dokumenOpenAPI } from "../docs/openapi.ts";

const docsRoutes = Router();

docsRoutes.get("/openapi.json", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(dokumenOpenAPI);
});

docsRoutes.get("/docs", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).type("html").send(halamanDokumentasi(dokumenOpenAPI));
});

export { docsRoutes };

