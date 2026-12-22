import { useEffect, useRef } from "react";
import { CalendarDays, CircleCheck, Clock3, Scale, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoTareaDetalle } from "@/features/shared/hooks/useCursoTareas";
import { getEditorText } from "@/features/shared/utils/CursoTextUtils";
import "./CursoTareaDetailDialog.css";

interface CursoTareaDetailDialogProps {
  tareaId: number;
  rol: "alumno" | "docente";
  onClose: () => void;
}

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeStyle: "short",
});

export function CursoTareaDetailDialog({
  tareaId,
  rol,
  onClose,
}: CursoTareaDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const query = useCursoTareaDetalle(tareaId, rol);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const tarea = query.data;

  return (
    <dialog
      ref={dialogRef}
      className="course-tarea-detail-dialog"
      aria-labelledby="course-tarea-detail-title"
      onClose={onClose}
    >
      <header className="course-tarea-detail-header">
        <div>
          <span className="course-eyebrow">DETALLE DE LA TAREA</span>
          <h2 id="course-tarea-detail-title">
            {tarea?.titulo ?? "Detalle de la tarea"}
          </h2>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Cerrar detalle" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      </header>

      {query.isPending ? (
        <CursoStatusMessage tone="loading">Cargando detalle de la tarea…</CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="error">
          {query.error instanceof Error ? query.error.message : "No se pudo cargar la tarea."}
        </CursoStatusMessage>
      ) : tarea ? (
        <div className="course-tarea-detail-content">
          <dl className="course-tarea-detail-grid">
            <div>
              <dt><Scale aria-hidden="true" /> Rubro</dt>
              <dd>{tarea.rubro?.nombre ?? `Rubro ${tarea.rubro_id}`}</dd>
            </div>
            <div>
              <dt><CircleCheck aria-hidden="true" /> Puntaje máximo</dt>
              <dd>{tarea.puntaje_maximo}</dd>
            </div>
            <div>
              <dt><CalendarDays aria-hidden="true" /> Fecha límite</dt>
              <dd>{dateFormatter.format(new Date(tarea.fecha_limite))}</dd>
            </div>
            <div>
              <dt><Clock3 aria-hidden="true" /> Entregas tardías</dt>
              <dd>{tarea.acepta_tardias ? "Se aceptan" : "No se aceptan"}</dd>
            </div>
          </dl>

          <section aria-labelledby="course-tarea-instructions-title">
            <h3 id="course-tarea-instructions-title">Instrucciones</h3>
            {tarea.instrucciones ? (
              <p className="course-tarea-instructions">
                {getEditorText(tarea.instrucciones)}
              </p>
            ) : (
              <p className="course-tarea-instructions-empty">
                Esta tarea no tiene instrucciones.
              </p>
            )}
          </section>
        </div>
      ) : null}
    </dialog>
  );
}
