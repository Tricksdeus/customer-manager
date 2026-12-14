import { app } from "./app.ts";
import { db } from "./config/database.ts";

const port = Number(process.env.PORT ?? 3000);
await db.$connect();
app.listen(port, "127.0.0.1", () => {
  console.log(`API disponible en http://127.0.0.1:${port}/api/clientes`);
});
