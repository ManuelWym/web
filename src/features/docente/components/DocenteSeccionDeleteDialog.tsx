import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteSeccionDelete } from "@/features/docente/hooks/useDocenteSecciones";
import { CursoSeccionConMaterialesError } from "@/features/docente/services/DocenteCursoContenidoService";
import type { CursoSeccion } from "@/features/shared/types/Curso";

interface DocenteSeccionDeleteDialogProps {
  cursoId: number;
  seccion: CursoSeccion;
  onClose: () => void;
}

export function DocenteSeccionDeleteDialog({ cursoId, seccion, onClose }: DocenteSeccionDeleteDialogProps) {
  const deleteMutation = useDocenteSeccionDelete(cursoId);
  const [materialsCount, setMaterialsCount] = useState<number | null>(null);
  const busy = deleteMutation.isPending;

  const remove = () => {
    const confirmar = materialsCount !== null;
    deleteMutation.mutate(
      { seccionId: seccion.id, confirmar },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (error instanceof CursoSeccionConMaterialesError && !confirmar) {
            setMaterialsCount(error.cantidad);
          }
        },
      },
    );
  };

  return (
    <DocenteCursoDialog
      titleId="course-section-delete-title"
      title="Eliminar sección"
      description="Esta acción no se puede deshacer."
      onClose={onClose}
      confirm
      busy={busy}
    >
      <p>¿Deseas eliminar <strong>{seccion.titulo}</strong>?</p>
      {materialsCount !== null && (
        <p role="alert">
          Esta sección contiene {materialsCount} materiales. Si continúas, también se eliminarán esos materiales y sus archivos.
        </p>
      )}
      <div className="course-sections-form-actions">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button>
        <Button type="button" disabled={busy} onClick={remove} className="course-sections-delete">
          <Trash2 aria-hidden="true" />{" "}
          {busy ? "Eliminando..." : materialsCount !== null ? "Eliminar sección y materiales" : "Eliminar"}
        </Button>
      </div>
    </DocenteCursoDialog>
  );
}
