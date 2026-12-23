import { useState } from "react";
import { ClipboardList, Eye, Link, Pencil, Plus, Rocket, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteTareaDeleteDialog } from "@/features/docente/components/DocenteTareaDeleteDialog";
import { DocenteTareaDialog } from "@/features/docente/components/DocenteTareaDialog";
import {
  useDocenteTareaEstado,
  useDocenteTareas,
} from "@/features/docente/hooks/useDocenteTareas";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { CursoTareaDetailDialog } from "@/features/shared/components/CursoTareaDetailDialog";
import { quitarTareaDeSecciones } from "@/features/shared/services/TareaSeccionStore";
import type { Tarea } from "@/features/shared/types/Tarea";
import "@/features/shared/components/CursoTareasEnSeccion.css";

interface DocenteTareasEnSeccionProps {
  cursoId: number;
  seccionId: string;
  tareaIds: number[];
  onCreate: () => void;
  onAssign: () => void;
  onSaved: (tarea: Tarea) => void;
  compact?: boolean;
}

type DialogState =
  | { kind: "edit"; tarea: Tarea }
  | { kind: "delete"; tarea: Tarea }
  | { kind: "detail"; tareaId: number }
  | null;

export function DocenteTareasEnSeccion({
  cursoId,
  seccionId,
  tareaIds,
  onCreate,
  onAssign,
  onSaved,
  compact = false,
}: DocenteTareasEnSeccionProps) {
  const query = useDocenteTareas(cursoId, "");
  const stateMutation = useDocenteTareaEstado(cursoId);
  const [dialog, setDialog] = useState<DialogState>(null);
  const tareas = (query.data ?? []).filter((tarea) => tareaIds.includes(tarea.id));

  const taskRows = (
    <>
      {query.isPending ? (
        <li><CursoStatusMessage tone="loading">Cargando tareas…</CursoStatusMessage></li>
      ) : query.error ? (
        <li>
          <CursoStatusMessage tone="alert">
            {query.error instanceof Error
              ? query.error.message
              : "No se pudieron cargar las tareas."}
          </CursoStatusMessage>
        </li>
      ) : tareas.length === 0 ? (
        <li className="course-section-tareas-empty">
          No hay tareas asociadas visualmente a esta unidad.
        </li>
      ) : (
        tareas.map((tarea) => (
          <li key={tarea.id} className="course-section-task-row">
            <span className="course-section-task-icon" aria-hidden="true">
              <ClipboardList />
            </span>
            <div className="course-section-task-details">
              <div>
                <strong>{tarea.titulo}</strong>
                <span className={`course-tareas-status ${tarea.estado}`}>
                  {tarea.estado === "publicada"
                    ? "Publicada"
                    : tarea.estado === "programada"
                      ? "Programada"
                      : "Borrador"}
                </span>
              </div>
            </div>
            <div className="course-tareas-row-actions">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Ver detalle de ${tarea.titulo}`}
                  title="Ver detalle"
                  onClick={() => setDialog({ kind: "detail", tareaId: tarea.id })}
                >
                  <Eye aria-hidden="true" />
                </Button>
                {tarea.estado === "publicada" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Regresar ${tarea.titulo} a borrador`}
                    title="Regresar a borrador"
                    disabled={stateMutation.isPending}
                    onClick={() => stateMutation.mutate({
                      tareaId: tarea.id,
                      estado: "borrador",
                    })}
                  >
                    <RotateCcw aria-hidden="true" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Publicar ${tarea.titulo}`}
                    title="Publicar"
                    disabled={stateMutation.isPending}
                    onClick={() => stateMutation.mutate({
                      tareaId: tarea.id,
                      estado: "publicada",
                    })}
                  >
                    <Rocket aria-hidden="true" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Editar ${tarea.titulo}`}
                  title="Editar"
                  onClick={() => setDialog({ kind: "edit", tarea })}
                >
                  <Pencil aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Eliminar ${tarea.titulo}`}
                  title="Eliminar"
                  onClick={() => setDialog({ kind: "delete", tarea })}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
            </div>
          </li>
        ))
      )}
    </>
  );

  return (
    <>
      {!compact && (
        <section className="course-section-tareas" aria-label={`Tareas de la unidad ${seccionId}`}>
          <div className="course-section-tareas-header">
            <strong>Tareas</strong>
            <div>
              <Button type="button" variant="outline" size="sm" onClick={onAssign}>
                <Link aria-hidden="true" /> Asignar
              </Button>
              <Button type="button" size="sm" onClick={onCreate}>
                <Plus aria-hidden="true" /> Crear tarea
              </Button>
            </div>
          </div>
          <ul className="course-section-tareas-list">{taskRows}</ul>
        </section>
      )}
      {compact && taskRows}
      {dialog?.kind === "edit" && (
        <DocenteTareaDialog
          cursoId={cursoId}
          tarea={dialog.tarea}
          onClose={() => setDialog(null)}
          onSaved={onSaved}
        />
      )}
      {dialog?.kind === "delete" && (
        <DocenteTareaDeleteDialog
          cursoId={cursoId}
          tarea={dialog.tarea}
          onClose={() => setDialog(null)}
          onDeleted={() => quitarTareaDeSecciones(cursoId, dialog.tarea.id)}
        />
      )}
      {dialog?.kind === "detail" && (
        <CursoTareaDetailDialog
          tareaId={dialog.tareaId}
          rol="docente"
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
