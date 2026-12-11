import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteMaterialDelete } from "@/features/docente/hooks/useDocenteMateriales";
import type { CursoMaterial } from "@/features/shared/types/Curso";

interface DocenteMaterialDeleteDialogProps {
  cursoId: number;
  material: CursoMaterial;
  onClose: () => void;
}

export function DocenteMaterialDeleteDialog({ cursoId, material, onClose }: DocenteMaterialDeleteDialogProps) {
  const deleteMutation = useDocenteMaterialDelete(cursoId);
  const busy = deleteMutation.isPending;

  return (
    <DocenteCursoDialog
      titleId="course-material-delete-title"
      title="Eliminar material"
      description="Esta acción no se puede deshacer."
      onClose={onClose}
      confirm
      busy={busy}
    >
      <p>
        ¿Deseas eliminar <strong>{material.titulo}</strong>?
        {material.tipo === "archivo" ? " También se eliminará el archivo asociado." : ""}
      </p>
      <div className="course-sections-form-actions">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button>
        <Button
          type="button"
          className="course-sections-delete"
          disabled={busy}
          onClick={() => deleteMutation.mutate(material.id, { onSuccess: onClose })}
        >
          <Trash2 aria-hidden="true" /> {busy ? "Eliminando..." : "Eliminar"}
        </Button>
      </div>
    </DocenteCursoDialog>
  );
}
