import express from "express";
import { handleError } from "./middlewares/errors.ts";
import { clientesRouter } from "./routes/clientes.ts";

export const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use("/api/clientes", clientesRouter);
app.use((_req, res) => {
  res.status(404).json({ error: { message: "Ruta no encontrada." } });
});
app.use(handleError);
