import { db } from "../src/config/database.ts";

const nombres = [
  "Ana Martínez",
  "Carlos García",
  "Lucía Fernández",
  "Javier Torres",
  "María López",
  "Diego Vega",
  "Clara Ortiz",
  "Joel Cabrera",
  "Alejandra Ruiz",
  "Nicolás Santos",
  "Elena Cruz",
  "Mateo Díaz",
];
const empresas = [
  "Acme México",
  "Nova Tecnologías",
  "Delta Solutions",
  "Orión Consultoría",
  "Vertex Systems",
];
try {
  const rows = nombres.map((nombre_completo, i) => ({
    nombre_completo,
    email:
      nombre_completo
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(" ", ".") + "@example.com",
    empresa: empresas[i % empresas.length],
    telefono: i % 4 === 2 ? null : "+52 33 5550 " + String(1200 + i),
  }));
  await db.$transaction(
    rows
      .reverse()
      .map((create) =>
        db.cliente.upsert({
          where: { email: create.email },
          create,
          update: {},
        }),
      ),
  );
} finally {
  await db.$disconnect();
}
