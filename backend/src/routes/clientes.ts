import { Router } from "express";
import * as controller from "../controllers/clientes.ts";

export const clientesRouter = Router();

clientesRouter.route("/").get(controller.listar).post(controller.crear);
clientesRouter.route("/:id")
  .get(controller.obtener)
  .put(controller.actualizar)
  .delete(controller.eliminar);
