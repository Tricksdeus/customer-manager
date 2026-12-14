import { useState, useEffect } from "react";
import {
  BookUser,
  Users,
  Building2,
  Phone,
  Plus,
  LoaderCircle,
  CircleCheck,
  X,
} from "lucide-react";
import { listar, type Cliente } from "./api";
import { Dialogo, type Accion } from "./Dialogo";
import { Directorio } from "./Directorio";

function Metricas({
  clientes,
  empresas,
}: {
  clientes: Cliente[];
  empresas: number;
}) {
  const telefono = clientes.filter((c) => c.telefono).length;
  const items = [
    {
      label: "Total de clientes",
      value: clientes.length,
      Icon: Users,
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      label: "Empresas",
      value: empresas,
      Icon: Building2,
      color: "bg-violet-50 text-violet-600 border-violet-100",
    },
    {
      label: "Con teléfono",
      value: telefono,
      Icon: Phone,
      color: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-5 my-6">
      {items.map(({ label, value, Icon, color }) => (
        <div
          key={label}
          className={
            "border rounded-2xl flex flex-col sm:flex-row items-center gap-2 sm:gap-4 py-4 sm:p-5 " +
            color
          }
        >
          <div className="rounded-full bg-white/85 p-2 sm:p-3">
            <Icon />
          </div>
          <div className="flex flex-col-reverse sm:flex-col text-center sm:text-left">
            <div className="text-xs sm:text-sm font-medium text-slate-700">
              {label}
            </div>
            <strong className="text-slate-950 text-2xl sm:text-3xl">
              {value}
            </strong>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [clientes, setClientes] = useState<Cliente[] | null>(null);
  const [accion, abrir] = useState<Accion | null>(null);
  const [error, setError] = useState("");
  const [aviso, notificar] = useState("");
  const [version, reiniciar] = useState(0);
  function cargar() {
    setError("");
    listar()
      .then(setClientes)
      .catch((e) => setError(e.message));
  }
  useEffect(cargar, []);
  useEffect(() => {
    if (aviso) {
      const t = setTimeout(() => notificar(""), 3500);
      return () => clearTimeout(t);
    }
  }, [aviso]);
  function completar(cliente: Cliente) {
    if (!clientes || !accion) return;
    if (accion.tipo === "crear") {
      setClientes([cliente, ...clientes]);
      reiniciar(version + 1);
      notificar("Cliente creado correctamente.");
    } else if (accion.tipo === "editar") {
      setClientes(clientes.map((c) => (c.id === cliente.id ? cliente : c)));
      notificar("Cliente actualizado.");
    } else {
      setClientes(clientes.filter((c) => c.id !== cliente.id));
      notificar("Cliente eliminado.");
    }
    abrir(null);
  }
  const empresas = [...new Set(clientes?.map((c) => c.empresa))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
  return (
    <>
      <header className="bg-white border-b border-slate-200">
        <div className="wrap flex gap-3 items-center h-17 font-bold text-lg tracking-tight">
          <span className="p-2 bg-blue-600 rounded-xl text-white">
            <BookUser size={22} />
          </span>
          Customer Manager
        </div>
      </header>
      <main className="wrap py-7 sm:py-10">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Gestor de clientes
            </h1>
            <p className="text-slate-600 mt-1 text-base">
              Administra los datos de tus clientes.
            </p>
          </div>
          <button
            disabled={!clientes}
            className="btn bg-blue-600 shadow-sm text-white"
            onClick={() => abrir({ tipo: "crear" })}
          >
            <Plus size={19} />
            Nuevo cliente
          </button>
        </div>
        {error ? (
          <div role="alert" className="mt-8 text-red-700">
            {error}{" "}
            <button className="underline" onClick={cargar}>
              Reintentar
            </button>
          </div>
        ) : clientes ? (
          <>
            <Metricas clientes={clientes} empresas={empresas.length} />
            <Directorio
              key={version}
              clientes={clientes}
              empresas={empresas}
              abrir={abrir}
            />
          </>
        ) : (
          <p role="status" className="flex gap-2 my-10">
            <LoaderCircle className="animate-spin" />
            Cargando clientes…
          </p>
        )}
      </main>
      {accion && (
        <Dialogo
          accion={accion}
          cerrar={() => abrir(null)}
          completar={completar}
        />
      )}
      {aviso && (
        <div
          role="status"
          className="fixed bottom-5 right-4 left-4 sm:left-auto flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 shadow-lg rounded-xl"
        >
          <CircleCheck />
          {aviso}
          <button aria-label="Cerrar aviso" onClick={() => notificar("")}>
            <X size={18} />
          </button>
        </div>
      )}
    </>
  );
}
