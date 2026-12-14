import { appendFileSync } from "node:fs";
import { resolve } from "node:path";

// Algunas versiones del motor requieren que el archivo ya exista.
const url = process.env.DATABASE_URL;
if (!url?.startsWith("file:"))
  throw new Error("Se requiere DATABASE_URL de SQLite.");
appendFileSync(resolve(import.meta.dirname, url.slice(5).split("?")[0]), "");
