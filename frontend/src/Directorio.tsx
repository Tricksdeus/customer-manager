import { useState } from "react";
import {
  Search,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  ContactRound,
} from "lucide-react";
import type { Cliente } from "./api";
import type { Accion } from "./Dialogo";

const porPagina = 5;
const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const tonos = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-800",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-700",
];

function Fila({
  cliente,
  abrir,
}: {
  cliente: Cliente;
  abrir: (accion: Accion) => void;
}) {
  const iniciales = cliente.nombre_completo
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <tr>
      <td>
        <div className="flex gap-3 items-center font-semibold">
          <span
            aria-hidden
            className={
              "rounded-full grid place-items-center text-xs size-9 shrink-0 " +
              tonos[cliente.id % 5]
            }
          >
            {iniciales}
          </span>
          {cliente.nombre_completo}
        </div>
      </td>
      <td>{cliente.email}</td>
      <td>{cliente.telefono ?? "Sin teléfono"}</td>
      <td>{cliente.empresa}</td>
      <td>
        <div className="flex gap-2 md:justify-end">
          <button
            className="action text-blue-700 hover:bg-blue-50"
            onClick={() => abrir({ tipo: "editar", cliente })}
          >
            <Pencil />
            Editar
          </button>
          <button
            className="action text-red-700 hover:bg-red-50"
            onClick={() => abrir({ tipo: "eliminar", cliente })}
          >
            <Trash2 />
            Eliminar
          </button>
        </div>
      </td>
    </tr>
  );
}

export function Directorio({
  clientes,
  empresas,
  abrir,
}: {
  clientes: Cliente[];
  empresas: string[];
  abrir: (accion: Accion) => void;
}) {
  const [busqueda, buscar] = useState("");
  const [empresa, filtrar] = useState("");
  const [pagina, ir] = useState(1);
  const consulta = normalizar(busqueda.trim());
  const filtro = empresas.includes(empresa) ? empresa : "";
  const resultados = clientes.filter(
    (c) =>
      (!filtro || c.empresa === filtro) &&
      [c.nombre_completo, c.email, c.empresa].some((value) =>
        normalizar(value).includes(consulta),
      ),
  );
  const total = resultados.length;
  const paginas = Math.ceil(total / porPagina);
  const actual = Math.min(pagina, paginas);
  const inicio = (actual - 1) * porPagina;
  const visibles = resultados.slice(inicio, inicio + porPagina);
  function limpiar() {
    buscar("");
    filtrar("");
    ir(1);
  }
  return (
    <section
      aria-label="Directorio"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row gap-3 p-5">
        <label className="relative grow">
          <Search />
          <input
            type="search"
            aria-label="Buscar clientes"
            placeholder="Buscar por nombre, correo o empresa"
            value={busqueda}
            onChange={(e) => {
              buscar(e.target.value);
              ir(1);
            }}
          />
        </label>
        <label className="relative sm:w-60">
          <ListFilter />
          <select
            aria-label="Filtrar por empresa"
            value={filtro}
            onChange={(e) => {
              filtrar(e.target.value);
              ir(1);
            }}
          >
            <option value="">Todas las empresas</option>
            {empresas.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </label>
      </div>
      {total === 0 ? (
        <div className="text-center py-14 px-4 border-t border-slate-100">
          <ContactRound className="mx-auto text-blue-500 mb-3" size={36} />
          <h2 className="text-lg font-semibold">
            {clientes.length ? "Sin resultados" : "Aún no hay clientes"}
          </h2>
          {clientes.length ? (
            <button className="text-blue-700 mt-2" onClick={limpiar}>
              Limpiar filtros
            </button>
          ) : (
            <p>Usa «Nuevo cliente» para agregar el primero.</p>
          )}
        </div>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                {[
                  "Nombre completo",
                  "Correo electrónico",
                  "Teléfono",
                  "Empresa",
                  "Acciones",
                ].map((h) => (
                  <th scope="col" key={h}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibles.map((cliente) => (
                <Fila key={cliente.id} cliente={cliente} abrir={abrir} />
              ))}
            </tbody>
          </table>
          <footer className="flex flex-wrap gap-3 items-center justify-between p-5 text-slate-600 text-sm">
            <span aria-live="polite">
              Mostrando {inicio + 1}–{inicio + visibles.length} de {total}{" "}
              {total === 1 ? "cliente" : "clientes"}
            </span>
            <nav aria-label="Paginación" className="flex gap-1.5">
              <button
                aria-label="Anterior"
                disabled={actual === 1}
                onClick={() => ir(actual - 1)}
              >
                <ChevronLeft />
              </button>
              {Array.from(
                { length: Math.min(3, paginas) },
                (_, i) => Math.max(1, Math.min(actual - 1, paginas - 2)) + i,
              ).map((n) => (
                <button
                  key={n}
                  aria-current={n === actual ? "page" : undefined}
                  onClick={() => ir(n)}
                >
                  {n}
                </button>
              ))}
              <button
                aria-label="Siguiente"
                disabled={actual === paginas}
                onClick={() => ir(actual + 1)}
              >
                <ChevronRight />
              </button>
            </nav>
          </footer>
        </>
      )}
    </section>
  );
}
