import type { Request, Response } from "express";
import { clienteSchema, idSchema } from "../schemas/cliente.ts";
import * as clientes from "../services/clientes.ts";

export async function listar(_req: Request, res: Response) {
  res.json({ data: await clientes.listar() });
}

export async function obtener(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  res.json({ data: await clientes.obtener(id) });
}

export async function crear(req: Request, res: Response) {
  const data = await clientes.crear(clienteSchema.parse(req.body));
  res.status(201).location(`/api/clientes/${data.id}`).json({ data });
}

export async function actualizar(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const data = await clientes.actualizar(id, clienteSchema.parse(req.body));
  res.json({ data });
}

export async function eliminar(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  await clientes.eliminar(id);
  res.json({ data: { id } });
}
