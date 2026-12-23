import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import {
  useDocenteTareaDelete,
  useDocenteTareaEstado,
} from "@/features/docente/hooks/useDocenteTareas";
import { TareaDeleteBlockedError } from "@/features/docente/services/DocenteTareaService";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { Tarea } from "@/features/shared/types/Tarea";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteTareaDeleteDialogProps {
  cursoId: number;
  tarea: Tarea;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DocenteTareaDeleteDialog({
  cursoId,
  tarea,
  onClose,
  onDeleted,
}: DocenteTareaDeleteDialogProps) {
  const deleteMutation = useDocenteTareaDelete(cursoId);
  const stateMutation = useDocenteTareaEstado(cursoId);
  const [error, setError] = useState("");
  const [blockedMessage, setBlockedMessage] = useState("");
  const busy = deleteMutation.isPending || stateMutation.isPending;

  const remove = async () => {
    setError("");
    setBlockedMessage("");
    try {
      await deleteMutation.mutateAsync(tarea.id);
      onDeleted?.();
      onClose();
    } catch (deleteError) {
      if (deleteError instanceof TareaDeleteBlockedError) {
        setBlockedMessage(deleteError.message);
      } else {
        setError(getErrorMessage(deleteError, "No se pudo eliminar la tarea."));
      }
    }
  };

  const returnToDraft = async () => {
    setError("");
    setBlockedMessage("");
    try {
      await stateMutation.mutateAsync({
        tareaId: tarea.id,
        estado: "borrador",
      });
      onClose();
    } catch (stateError) {
      setError(getErrorMessage(stateError, "No se pudo regresar la tarea a borrador."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-tarea-delete-title"
      title="Eliminar tarea"
      description="Solo se pueden eliminar tareas sin entregas ni calificaciones."
      onClose={onClose}
      confirm
      busy={busy}
    >
      <p>
        ¿Deseas eliminar <strong>{tarea.titulo}</strong>?
      </p>
      {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
      {blockedMessage && <CursoStatusMessage tone="alert">{blockedMessage}</CursoStatusMessage>}
      {blockedMessage && tarea.estado === "publicada" && (
        <p className="course-tarea-delete-hint">
          Si la tarea ya tiene entregas, primero regresa la tarea a borrador.
        </p>
      )}
      <div className="course-sections-form-actions">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
          Cancelar
        </Button>
        {blockedMessage && tarea.estado === "publicada" && (
          <Button type="button" disabled={busy} onClick={returnToDraft}>
            <RotateCcw aria-hidden="true" /> Regresar a borrador
          </Button>
        )}
        <Button
          type="button"
          className="course-sections-delete"
          disabled={busy}
          onClick={remove}
        >
          <Trash2 aria-hidden="true" /> {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
        </Button>
      </div>
    </DocenteCursoDialog>
  );
}
