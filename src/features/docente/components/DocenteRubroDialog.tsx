import { useState, type SubmitEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteRubroSave } from "@/features/docente/hooks/useDocenteRubros";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { Rubro } from "@/features/shared/types/Rubro";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteRubroDialogProps {
  cursoId: number;
  rubro: Rubro | null;
  rubros: Rubro[];
  onClose: () => void;
}

export function DocenteRubroDialog({
  cursoId,
  rubro,
  rubros,
  onClose,
}: DocenteRubroDialogProps) {
  const saveMutation = useDocenteRubroSave(cursoId);
  const [nombre, setNombre] = useState(rubro?.nombre ?? "");
  const [porcentaje, setPorcentaje] = useState(rubro ? String(rubro.porcentaje) : "");
  const [error, setError] = useState("");

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nombreNormalizado = nombre.trim();
    const porcentajeNumero = Number(porcentaje);

    if (!nombreNormalizado) {
      setError("El nombre del rubro es obligatorio.");
      return;
    }
    if (
      rubros.some((item) =>
        item.id !== rubro?.id &&
        item.nombre.localeCompare(nombreNormalizado, "es", { sensitivity: "accent" }) === 0,
      )
    ) {
      setError("Ya existe un rubro con ese nombre en el curso.");
      return;
    }
    if (!Number.isSafeInteger(porcentajeNumero) || porcentajeNumero < 1 || porcentajeNumero > 100) {
      setError("El porcentaje debe ser un número entero entre 1 y 100.");
      return;
    }

    setError("");
    try {
      await saveMutation.mutateAsync({
        rubro,
        payload: { nombre: nombreNormalizado, porcentaje: porcentajeNumero },
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo guardar el rubro."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-rubro-dialog-title"
      title={rubro ? "Editar rubro" : "Agregar rubro"}
      description="El porcentaje debe ser un número entero entre 1 y 100."
      onClose={onClose}
      busy={saveMutation.isPending}
    >
      <form className="course-sections-form" onSubmit={submit}>
        <label>
          Nombre <span aria-hidden="true">*</span>
          <input
            required
            maxLength={100}
            value={nombre}
            onChange={(event) => { setNombre(event.target.value); setError(""); }}
            placeholder="Ej. Tareas"
          />
        </label>
        <label>
          Porcentaje <span aria-hidden="true">*</span>
          <input
            required
            type="number"
            min={1}
            max={100}
            step={1}
            value={porcentaje}
            onChange={(event) => { setPorcentaje(event.target.value); setError(""); }}
            placeholder="Ej. 30"
          />
          <small>Porcentaje del curso, sin el símbolo %.</small>
        </label>
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" disabled={saveMutation.isPending} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            <Save aria-hidden="true" /> {saveMutation.isPending ? "Guardando..." : "Guardar rubro"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
