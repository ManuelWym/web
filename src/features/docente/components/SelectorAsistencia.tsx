import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";
import type { SelectorAsistenciaProps } from "@/features/docente/types/SelectorAsistencia";

interface OpcionAsistencia {
  id: EstadoAsistencia;
  etiqueta: string;
  sigla: string;
  estiloActivo: string;
}

const OPCIONES: OpcionAsistencia[] = [
  {
    id: "presente",
    etiqueta: "Presente",
    sigla: "P",
    estiloActivo: "bg-emerald-600 text-white border-emerald-600",
  },
  {
    id: "ausente",
    etiqueta: "Ausente",
    sigla: "A",
    estiloActivo: "bg-rose-600 text-white border-rose-600",
  },
  {
    id: "retardo",
    etiqueta: "Retardo",
    sigla: "R",
    estiloActivo: "bg-amber-500 text-white border-amber-500",
  },
  {
    id: "justificado",
    etiqueta: "Justificado",
    sigla: "J",
    estiloActivo: "bg-sky-600 text-white border-sky-600",
  },
];

export function SelectorAsistencia({ valor, onChange }: SelectorAsistenciaProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Estado de asistencia"
      className="inline-flex gap-1 rounded-lg border border-gray-300 bg-gray-50 p-1"
    >
      {OPCIONES.map((opcion) => {
        const activo = valor === opcion.id;
        return (
          <button
            key={opcion.id}
            type="button"
            role="radio"
            aria-label={opcion.etiqueta}
            aria-checked={activo}
            title={opcion.etiqueta}
            onClick={() => onChange(opcion.id)}
            className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
              activo
                ? opcion.estiloActivo
                : "border-transparent bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="sm:hidden">{opcion.sigla}</span>
            <span className="hidden sm:inline">{opcion.etiqueta}</span>
          </button>
        );
      })}
    </div>
  );
}
