import { useState } from "react";
import { ClipboardList, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { CursoTareaDetailDialog } from "@/features/shared/components/CursoTareaDetailDialog";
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

export function AlumnoTareasPanel({ cursoId }: AlumnoTareasPanelProps) {
  const [filtro, setFiltro] = useState<TareaFiltro>("");
  const [tareaId, setTareaId] = useState<number | null>(null);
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
                <th><span className="course-tareas-visually-hidden">Detalle</span></th>
              </tr>
            </thead>
            <tbody>
              {tareas.map((tarea) => (
                <tr key={tarea.id}>
                  <td>{tarea.titulo}</td>
                  <td>{tarea.rubro?.nombre ?? `Rubro ${tarea.rubro_id}`}</td>
                  <td>{tarea.puntaje_maximo}</td>
                  <td>{dateFormatter.format(new Date(tarea.fecha_limite))}</td>
                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Ver detalle de ${tarea.titulo}`}
                      onClick={() => setTareaId(tarea.id)}
                    >
                      <Eye aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
              {tareas.length === 0 && (
                <tr>
                  <td colSpan={5} className="course-tareas-empty">
                    No hay tareas publicadas para este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {tareaId !== null && (
        <CursoTareaDetailDialog
          tareaId={tareaId}
          rol="alumno"
          onClose={() => setTareaId(null)}
        />
      )}
    </>
  );
}
