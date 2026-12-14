import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { once } from "node:events";

const dir = mkdtempSync(join(tmpdir(), "clientes-"));
writeFileSync(join(dir, "test.db"), "");
process.env.DATABASE_URL = "file:" + join(dir, "test.db").replaceAll("\\", "/");
const { app } = await import("../src/app.ts");
const { db } = await import("../src/config/database.ts");
let server;
let url;

before(async () => {
  execFileSync(process.execPath, [
    "node_modules/prisma/build/index.js",
    "migrate",
    "deploy",
  ]);
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  url = "http://127.0.0.1:" + server.address().port + "/api/clientes";
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await db.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

async function request(method, path, status, body) {
  const res = await fetch(url + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  assert.equal(res.status, status, JSON.stringify(json));
  if (status >= 400) assert.ok(json.error.message);
  return json.data;
}

const input = {
  nombre_completo: "Ana López",
  empresa: "Luna",
  email: "ana@example.com",
};

test("Crea, normaliza, lista, actualiza y elimina", async () => {
  const saved = await request("POST", "", 201, {
    ...input,
    email: " ANA@example.com ",
  });
  const path = "/" + saved.id;
  assert.deepEqual(saved, { ...input, id: saved.id, telefono: null });
  assert.deepEqual(await request("GET", "", 200), [saved]);
  const changes = { ...input, empresa: "Sol", telefono: "3312345678" };
  await request("PUT", path, 200, changes);
  assert.deepEqual(await request("GET", path, 200), {
    ...changes,
    id: saved.id,
  });
  await request("DELETE", path, 200);
  await request("GET", path, 404);
});

test("Rechaza duplicados en altas y cambios sin modificar el original", async () => {
  await request("POST", "", 201, input);
  await request("POST", "", 409, {
    ...input,
    email: input.email.toUpperCase(),
  });
  const other = await request("POST", "", 201, {
    ...input,
    email: "otra@example.com",
  });
  await request("PUT", "/" + other.id, 409, input);
  assert.deepEqual(await request("GET", "/" + other.id, 200), other);
});

test("Valida campos e identificadores", async () => {
  for (const fields of [
    { email: "abc" },
    { nombre_completo: " " },
    { empresa: null },
    { id: 1 },
  ]) {
    await request("POST", "", 400, { ...input, ...fields });
  }
  await request("GET", "/0", 400);
  await request("PUT", "/1", 400, {});
});

test("Cliente inexistente", async () => {
  await request("PUT", "/999", 404, input);
  await request("DELETE", "/999", 404);
});
