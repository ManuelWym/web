import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteRubroDelete } from "@/features/docente/hooks/useDocenteRubros";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { Rubro } from "@/features/shared/types/Rubro";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteRubroDeleteDialogProps {
  cursoId: number;
  rubro: Rubro;
  onClose: () => void;
}

export function DocenteRubroDeleteDialog({
  cursoId,
  rubro,
  onClose,
}: DocenteRubroDeleteDialogProps) {
  const deleteMutation = useDocenteRubroDelete(cursoId);
  const [error, setError] = useState("");

  const remove = async () => {
    setError("");
    try {
      await deleteMutation.mutateAsync(rubro.id);
      onClose();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "No se pudo eliminar el rubro."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-rubro-delete-title"
      title="Eliminar rubro"
      description="Esta acción no se puede deshacer."
      onClose={onClose}
      confirm
      busy={deleteMutation.isPending}
    >
      <p>
        ¿Deseas eliminar <strong>{rubro.nombre}</strong> ({rubro.porcentaje}%)?
      </p>
      {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
      <div className="course-sections-form-actions">
        <Button type="button" variant="outline" disabled={deleteMutation.isPending} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="button"
          className="course-sections-delete"
          disabled={deleteMutation.isPending}
          onClick={remove}
        >
          <Trash2 aria-hidden="true" /> {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
        </Button>
      </div>
    </DocenteCursoDialog>
  );
}
