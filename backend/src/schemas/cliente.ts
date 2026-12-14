import { z } from "zod";

const requerido = z.string("Se requiere texto.").trim().min(1, "Campo obligatorio.");

export const clienteSchema = z.strictObject({
  nombre_completo: requerido,
  email: requerido.toLowerCase().pipe(z.email("Correo electrónico inválido.")),
  telefono: z.string("Teléfono inválido.").trim().nullish().transform(value => value || null),
  empresa: requerido,
}, { error: "Se esperaba un objeto con los campos del cliente." });

export const idSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, "ID inválido.").transform(Number)
    .pipe(z.int32("ID fuera de rango.")),
});

export type ClienteInput = z.output<typeof clienteSchema>;
