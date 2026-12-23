import { useState } from "react";
import { ClipboardList, Eye } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoTareas } from "@/features/shared/hooks/useCursoTareas";
import type { TareaFiltro } from "@/features/shared/types/Tarea";
import "@/features/docente/components/DocenteTareasPanel.css";

interface AlumnoTareasPanelProps {
  cursoId: number;
}

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

function getEstadoLabel(tarea: {
  fecha_limite: string;
  mi_estado?: "pendiente" | "entregada" | "tardia" | "calificada" | null;
}, ahora: number): string {
  if (tarea.mi_estado === "entregada") return "Entregado";
  if (tarea.mi_estado === "tardia") return "Entregado con retardo";
  if (tarea.mi_estado === "calificada") return "Calificada";
  if (new Date(tarea.fecha_limite).getTime() < ahora) return "No entregado";
  return "Pendiente";
}

export function AlumnoTareasPanel({ cursoId }: AlumnoTareasPanelProps) {
  const [filtro, setFiltro] = useState<TareaFiltro>("");
  const [ahora] = useState(() => Date.now());
  const navigate = useNavigate();
  const query = useCursoTareas(cursoId, filtro, "alumno");

  if (query.isPending) {
    return <CursoStatusMessage tone="loading">Cargando tareas…</CursoStatusMessage>;
  }
  if (query.error) {
    return (
      <CursoStatusMessage tone="error">
        {query.error instanceof Error ? query.error.message : "No se pudieron cargar las tareas."}
      </CursoStatusMessage>
    );
  }

  const tareas = query.data ?? [];

  return (
    <>
      <section className="course-tareas" aria-labelledby="course-alumno-tareas-title">
        <div className="course-tareas-heading">
          <div>
            <span className="course-eyebrow">ACTIVIDADES</span>
            <h2 id="course-alumno-tareas-title">
              <ClipboardList aria-hidden="true" /> Tareas
            </h2>
            <p>Consulta las tareas publicadas de este curso.</p>
          </div>
        </div>

        <label className="course-tareas-filter">
          Mostrar
          <select
            value={filtro}
            onChange={(event) => setFiltro(event.target.value as TareaFiltro)}
          >
            <option value="">Todas las tareas</option>
            <option value="proximas">Próximas</option>
            <option value="vencidas">Vencidas</option>
          </select>
        </label>

        <div className="course-tareas-table-wrap">
          <table className="course-tareas-table" aria-label="Tareas publicadas del curso">
            <thead>
              <tr>
                <th>Título</th>
                <th>Rubro</th>
                <th>Puntaje</th>
                <th>Fecha límite</th>
                <th>Mi estado</th>
                <th><span className="course-tareas-visually-hidden">Detalle</span></th>
              </tr>
            </thead>
            <tbody>
              {tareas.map((tarea) => (
                <tr key={tarea.id}>
                  <td>
                    <Link to={`/alumno/tareas/${tarea.id}`}>
                      {tarea.titulo}
                    </Link>
                  </td>
                  <td>{tarea.rubro?.nombre ?? `Rubro ${tarea.rubro_id}`}</td>
                  <td>{tarea.puntaje_maximo}</td>
                  <td>{dateFormatter.format(new Date(tarea.fecha_limite))}</td>
                  <td>
                    <span className={`course-tareas-status ${tarea.mi_estado ?? "pendiente"}`}>
                      {getEstadoLabel(tarea, ahora)}
                    </span>
                  </td>
                  <td>
                    <div className="course-tareas-row-actions">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Ver detalle de ${tarea.titulo}`}
                        title="Ver detalle de la tarea"
                        onClick={() => navigate(`/alumno/tareas/${tarea.id}`)}
                      >
                        <Eye aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {tareas.length === 0 && (
                <tr>
                  <td colSpan={6} className="course-tareas-empty">
                    No hay tareas publicadas para este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </>
  );
}
