export type Datos = {
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
};
export type Cliente = Datos & { id: number };

async function request<T>(path = "", method = "GET", body?: Datos): Promise<T> {
  const response = await fetch("/api/clientes" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("No se pudo conectar con el servidor.");
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.data)
    throw new Error(
      json?.error?.message ??
        "No se pudo completar la solicitud. Verifica que la API esté activa.",
    );
  return json.data;
}
export const listar = () => request<Cliente[]>();
export const guardar = (datos: Datos, id?: number) =>
  id
    ? request<Cliente>("/" + id, "PUT", datos)
    : request<Cliente>("", "POST", datos);
export const eliminar = (id: number) =>
  request<{ id: number }>("/" + id, "DELETE");
