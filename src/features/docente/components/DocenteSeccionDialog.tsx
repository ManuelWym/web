import { useState, type SubmitEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteSeccionSave } from "@/features/docente/hooks/useDocenteSecciones";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { CursoSeccion } from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteSeccionDialogProps {
  cursoId: number;
  seccion: CursoSeccion | null;
  onClose: () => void;
}

export function DocenteSeccionDialog({ cursoId, seccion, onClose }: DocenteSeccionDialogProps) {
  const saveMutation = useDocenteSeccionSave(cursoId);
  const [titulo, setTitulo] = useState(seccion?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(seccion?.descripcion ?? "");
  const [error, setError] = useState("");

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tituloLimpio = titulo.trim();
    if (!tituloLimpio) {
      setError("El título de la sección es obligatorio.");
      return;
    }
    if (tituloLimpio.length > 150) {
      setError("El título no puede tener más de 150 caracteres.");
      return;
    }

    setError("");
    try {
      await saveMutation.mutateAsync({
        seccion,
        payload: { titulo: tituloLimpio, descripcion: descripcion.trim() || null },
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo guardar la sección."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-section-dialog-title"
      title={seccion ? "Editar sección" : "Nueva sección"}
      description={seccion ? "Actualiza el contenido de esta unidad." : "Organiza una unidad o tema al final del curso."}
      onClose={onClose}
    >
      <form className="course-sections-form" onSubmit={submit}>
        <label>
          Título <span aria-hidden="true">*</span>
          <input
            required
            maxLength={150}
            value={titulo}
            onChange={(event) => { setTitulo(event.target.value); setError(""); }}
            placeholder="Ej. Unidad 1: Introducción"
          />
          <small>{titulo.length}/150 caracteres</small>
        </label>
        <label>
          Descripción
          <textarea
            rows={4}
            value={descripcion}
            onChange={(event) => { setDescripcion(event.target.value); setError(""); }}
            placeholder="Describe brevemente esta sección (opcional)"
          />
        </label>
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            <Save aria-hidden="true" /> {saveMutation.isPending ? "Guardando..." : "Guardar sección"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
