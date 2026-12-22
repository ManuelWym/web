import { useState } from "react";
import {
  ClipboardList,
  Eye,
  Pencil,
  Plus,
  Rocket,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteTareaDeleteDialog } from "@/features/docente/components/DocenteTareaDeleteDialog";
import { DocenteTareaDialog } from "@/features/docente/components/DocenteTareaDialog";
import {
  useDocenteTareaEstado,
  useDocenteTareas,
} from "@/features/docente/hooks/useDocenteTareas";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { CursoTareaDetailDialog } from "@/features/shared/components/CursoTareaDetailDialog";
import { useCursoRubros } from "@/features/shared/hooks/useCursoRubros";
import type { Tarea, TareaFiltro } from "@/features/shared/types/Tarea";
import "./DocenteTareasPanel.css";

interface DocenteTareasPanelProps {
  cursoId: number;
}

type TareaDialogState =
  | { kind: "form"; tarea: Tarea | null }
  | { kind: "delete"; tarea: Tarea }
  | { kind: "detail"; tareaId: number }
  | null;

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function DocenteTareasPanel({ cursoId }: DocenteTareasPanelProps) {
  const [filtro, setFiltro] = useState<TareaFiltro>("");
  const query = useDocenteTareas(cursoId, filtro);
  const rubrosQuery = useCursoRubros(cursoId);
  const stateMutation = useDocenteTareaEstado(cursoId);
  const [dialog, setDialog] = useState<TareaDialogState>(null);
  const closeDialog = () => setDialog(null);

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
  const rubros = rubrosQuery.data?.rubros ?? [];

  return (
    <>
      <section className="course-tareas" aria-labelledby="course-tareas-title">
        <div className="course-tareas-heading">
          <div>
            <span className="course-eyebrow">ACTIVIDADES</span>
            <h2 id="course-tareas-title">
              <ClipboardList aria-hidden="true" /> Tareas
            </h2>
            <p>Crea tareas como borrador y administra sus datos.</p>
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
          <Button type="button" onClick={() => setDialog({ kind: "form", tarea: null })}>
            <Plus aria-hidden="true" /> Crear tarea
          </Button>
        </div>

        <div className="course-tareas-table-wrap">
          <table className="course-tareas-table" aria-label="Tareas del curso">
            <thead>
              <tr>
                <th>Título</th>
                <th>Rubro</th>
                <th>Puntaje</th>
                <th>Fecha límite</th>
                <th>Estado</th>
                <th><span className="course-tareas-visually-hidden">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {tareas.map((tarea) => {
                const rubro = rubros.find((item) => item.id === tarea.rubro_id);
                return (
                  <tr key={tarea.id}>
                    <td>{tarea.titulo}</td>
                    <td>{rubro?.nombre ?? `Rubro ${tarea.rubro_id}`}</td>
                    <td>{tarea.puntaje_maximo}</td>
                    <td>{dateFormatter.format(new Date(tarea.fecha_limite))}</td>
                    <td>
                      <span className={`course-tareas-status ${tarea.estado}`}>
                        {tarea.estado === "publicada"
                          ? "Publicada"
                          : tarea.estado === "programada"
                            ? "Programada"
                            : "Borrador"}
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
                          onClick={() => setDialog({ kind: "detail", tareaId: tarea.id })}
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        {tarea.estado === "publicada" && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Regresar ${tarea.titulo} a borrador`}
                            title="Regresar la tarea a borrador"
                            disabled={stateMutation.isPending}
                            onClick={() =>
                              stateMutation.mutate({
                                tareaId: tarea.id,
                                estado: "borrador",
                              })
                            }
                          >
                            <RotateCcw aria-hidden="true" />
                          </Button>
                        )}
                        {tarea.estado !== "publicada" && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Publicar ${tarea.titulo}`}
                            title="Publicar la tarea"
                            disabled={stateMutation.isPending}
                            onClick={() =>
                              stateMutation.mutate({
                                tareaId: tarea.id,
                                estado: "publicada",
                              })
                            }
                          >
                            <Rocket aria-hidden="true" />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${tarea.titulo}`}
                          title="Editar la tarea"
                          onClick={() => setDialog({ kind: "form", tarea })}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar ${tarea.titulo}`}
                          title="Eliminar la tarea"
                          onClick={() => setDialog({ kind: "delete", tarea })}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {tareas.length === 0 && (
                <tr>
                  <td colSpan={6} className="course-tareas-empty">
                    Este curso aún no tiene tareas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {dialog?.kind === "form" && (
        <DocenteTareaDialog cursoId={cursoId} tarea={dialog.tarea} onClose={closeDialog} />
      )}
      {dialog?.kind === "delete" && (
        <DocenteTareaDeleteDialog
          cursoId={cursoId}
          tarea={dialog.tarea}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "detail" && (
        <CursoTareaDetailDialog
          tareaId={dialog.tareaId}
          rol="docente"
          onClose={closeDialog}
        />
      )}
    </>
  );
}
