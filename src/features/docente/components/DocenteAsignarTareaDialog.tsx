import { useState, type SubmitEvent } from "react";
import { Link } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteTareas } from "@/features/docente/hooks/useDocenteTareas";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";

interface DocenteAsignarTareaDialogProps {
  cursoId: number;
  assignedTaskIds: number[];
  onAssign: (tareaId: number) => void;
  onClose: () => void;
}

export function DocenteAsignarTareaDialog({
  cursoId,
  assignedTaskIds,
  onAssign,
  onClose,
}: DocenteAsignarTareaDialogProps) {
  const query = useDocenteTareas(cursoId, "");
  const [tareaId, setTareaId] = useState("");
  const [error, setError] = useState("");
  const tareasDisponibles = (query.data ?? []).filter(
    (tarea) => !assignedTaskIds.includes(tarea.id),
  );

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = Number(tareaId);
    if (!Number.isSafeInteger(id) || id < 1) {
      setError("Selecciona una tarea.");
      return;
    }
    onAssign(id);
    onClose();
  };

  return (
    <DocenteCursoDialog
      titleId="course-task-assignment-title"
      title="Asignar tarea a la unidad"
      description="La asociación se muestra solo durante esta sesión."
      onClose={onClose}
    >
      <form className="course-sections-form" onSubmit={submit}>
        {query.isPending ? (
          <CursoStatusMessage tone="loading">Cargando tareas…</CursoStatusMessage>
        ) : query.error ? (
          <CursoStatusMessage tone="alert">
            {query.error instanceof Error
              ? query.error.message
              : "No se pudieron cargar las tareas."}
          </CursoStatusMessage>
        ) : tareasDisponibles.length === 0 ? (
          <CursoStatusMessage tone="alert">
            Todas las tareas ya están asignadas a una unidad.
          </CursoStatusMessage>
        ) : (
          <label>
            Tarea <span aria-hidden="true">*</span>
            <select
              required
              value={tareaId}
              onChange={(event) => { setTareaId(event.target.value); setError(""); }}
            >
              <option value="">Selecciona una tarea</option>
              {tareasDisponibles.map((tarea) => (
                <option key={tarea.id} value={tarea.id}>
                  {tarea.titulo}
                </option>
              ))}
            </select>
          </label>
        )}
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={query.isPending || tareasDisponibles.length === 0}>
            <Link aria-hidden="true" /> Asignar tarea
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
