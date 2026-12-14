import { db } from "../config/database.ts";
import type { ClienteInput } from "../schemas/cliente.ts";

export function listar() {
  return db.cliente.findMany({ orderBy: { id: "desc" } });
}

export function obtener(id: number) {
  return db.cliente.findUniqueOrThrow({ where: { id } });
}

export function crear(data: ClienteInput) {
  return db.cliente.create({ data });
}

export function actualizar(id: number, data: ClienteInput) {
  return db.cliente.update({ where: { id }, data });
}

export function eliminar(id: number) {
  return db.cliente.delete({ where: { id } });
}
