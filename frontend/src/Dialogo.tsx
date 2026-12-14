import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, UserPlus, UserRoundPen, Trash2, X } from "lucide-react";
import { guardar, eliminar, type Cliente, type Datos } from "./api";

export type Accion =
  | { tipo: "crear"; cliente?: undefined }
  | { tipo: "editar" | "eliminar"; cliente: Cliente };
type Props = {
  accion: Accion;
  cerrar: () => void;
  completar: (cliente: Cliente) => void;
};

const campos = [
  ["nombre_completo", "Nombre completo", "text", "name"],
  ["email", "Correo electrónico", "email", "email"],
  ["telefono", "Teléfono", "tel", "tel"],
  ["empresa", "Empresa", "text", "organization"],
] as const;

export function Dialogo({ accion, cerrar, completar }: Props) {
  const { tipo, cliente } = accion;
  const borrar = tipo === "eliminar";
  const titulo = borrar
    ? "Eliminar cliente"
    : cliente
      ? "Editar cliente"
      : "Nuevo cliente";
  const Icono = borrar ? Trash2 : cliente ? UserRoundPen : UserPlus;
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ocupado) return;
    const form = new FormData(event.currentTarget);
    const valor = (key: string) => String(form.get(key) ?? "").trim();
    const datos: Datos = {
      nombre_completo: valor("nombre_completo"),
      email: valor("email"),
      empresa: valor("empresa"),
      telefono: valor("telefono") || null,
    };
    setError("");
    if (!borrar) {
      const issues: Record<string, string> = {};
      for (const [key] of campos)
        if (key !== "telefono" && !datos[key])
          issues[key] = "Campo obligatorio.";
      if (datos.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email))
        issues.email = "Escribe un correo válido.";
      setErrores(issues);
      if (Object.keys(issues).length) return;
    }
    setOcupado(true);
    try {
      if (tipo === "eliminar") {
        await eliminar(cliente.id);
        completar(cliente);
      } else completar(await guardar(datos, cliente?.id));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo completar la operación.",
      );
      setOcupado(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="titulo"
      onCancel={(e) => {
        e.preventDefault();
        if (!ocupado) cerrar();
      }}
    >
      <form noValidate onSubmit={enviar} className="space-y-5 p-6">
        <div className="flex items-center gap-3">
          <Icono className={borrar ? "text-red-600" : "text-blue-600"} />
          <h2 id="titulo" className="text-xl font-bold">
            {titulo}
          </h2>
          <button
            type="button"
            className="ml-auto p-1"
            disabled={ocupado}
            aria-label="Cerrar"
            onClick={cerrar}
          >
            <X size={20} />
          </button>
        </div>
        {borrar ? (
          <p>
            ¿Quieres eliminar a <strong>{cliente.nombre_completo}</strong>? Esta
            acción no se puede deshacer.
          </p>
        ) : (
          campos.map(([key, label, type, auto]) => (
            <label className="block font-semibold" key={key}>
              {label}{" "}
              {key === "telefono" ? (
                <span className="text-slate-500 font-normal">(opcional)</span>
              ) : (
                <span className="text-red-600">*</span>
              )}
              <input
                className="mt-1.5 font-normal"
                name={key}
                type={type}
                required={key !== "telefono"}
                autoComplete={auto}
                defaultValue={cliente?.[key] ?? ""}
                aria-invalid={!!errores[key]}
                onInput={() => {
                  setErrores({ ...errores, [key]: "" });
                  setError("");
                }}
              />
              {errores[key] && (
                <small role="alert" className="text-red-700">
                  {errores[key]}
                </small>
              )}
            </label>
          ))
        )}
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={ocupado}
            onClick={cerrar}
            className="btn border border-slate-300"
          >
            Cancelar
          </button>
          <button
            disabled={ocupado}
            className={
              "btn text-white " + (borrar ? "bg-red-600" : "bg-blue-600")
            }
          >
            {ocupado && <LoaderCircle size={16} className="animate-spin" />}
            {borrar ? "Eliminar" : "Guardar"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
