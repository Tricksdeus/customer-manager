import { Prisma } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function handleError(err: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    const details = err.issues.map(({ path, message }) => ({
      field: path.join(".") || "body", message,
    }));
    return res.status(400).json({ error: { message: "Datos inválidos.", details } });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: { message: "El correo ya está registrado." } });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ error: { message: "Cliente no encontrado." } });
    }
  }

  if (err instanceof Error && "status" in err) {
    if (err.status === 400) {
      return res.status(400).json({ error: { message: "JSON inválido." } });
    }
    if (err.status === 413 || err.status === 415) {
      const message = err.status === 413 ? "Solicitud demasiado grande." : "Codificación no admitida.";
      return res.status(err.status).json({ error: { message } });
    }
  }

  console.error(err);
  res.status(500).json({ error: { message: "Error interno del servidor." } });
}
