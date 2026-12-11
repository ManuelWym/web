import { useState, type SubmitEvent } from "react";
import { ArrowDownUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteMaterialMove } from "@/features/docente/hooks/useDocenteMateriales";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { CursoMaterial, CursoSeccion } from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteMaterialMoveDialogProps {
  cursoId: number;
  material: CursoMaterial;
  secciones: CursoSeccion[];
  onClose: () => void;
}

export function DocenteMaterialMoveDialog({ cursoId, material, secciones, onClose }: DocenteMaterialMoveDialogProps) {
  const moveMutation = useDocenteMaterialMove(cursoId);
  const [seccionId, setSeccionId] = useState(material.seccion_id);
  const [orden, setOrden] = useState(material.orden);
  const [error, setError] = useState("");
  const destino = secciones.find((seccion) => seccion.id === seccionId);
  const maxOrden = destino
    ? destino.materiales.length + (destino.id === material.seccion_id ? 0 : 1)
    : 1;

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await moveMutation.mutateAsync({ materialId: material.id, seccionId, orden });
      onClose();
    } catch (moveError) {
      setError(getErrorMessage(moveError, "No se pudo mover el material."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-material-move-title"
      title="Mover o reordenar material"
      description="Elige la sección y la posición del material."
      onClose={onClose}
    >
      <form className="course-sections-form" onSubmit={submit}>
        <label>
          Sección de destino
          <select
            value={seccionId}
            onChange={(event) => {
              const nextId = event.target.value;
              const nextSection = secciones.find((seccion) => seccion.id === nextId);
              setSeccionId(nextId);
              setOrden(nextId === material.seccion_id ? material.orden : (nextSection?.materiales.length ?? 0) + 1);
            }}
          >
            {secciones.map((seccion) => (
              <option key={seccion.id} value={seccion.id}>{seccion.titulo}</option>
            ))}
          </select>
        </label>
        <label>
          Posición
          <input
            type="number"
            min={1}
            max={maxOrden}
            required
            value={orden}
            onChange={(event) => setOrden(Number(event.target.value))}
          />
          <small>1 es la primera posición; máximo {maxOrden}.</small>
        </label>
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={moveMutation.isPending || secciones.length === 0}>
            <ArrowDownUp aria-hidden="true" /> {moveMutation.isPending ? "Moviendo..." : "Guardar posición"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
