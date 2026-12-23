import { useState, type SubmitEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteTareaSave } from "@/features/docente/hooks/useDocenteTareas";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoRubros } from "@/features/shared/hooks/useCursoRubros";
import type { Tarea } from "@/features/shared/types/Tarea";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";
import "./DocenteTareasPanel.css";

interface DocenteTareaDialogProps {
  cursoId: number;
  tarea: Tarea | null;
  onClose: () => void;
  onSaved?: (tarea: Tarea) => void;
}

function toDateTimeLocal(value: string): string {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function DocenteTareaDialog({
  cursoId,
  tarea,
  onClose,
  onSaved,
}: DocenteTareaDialogProps) {
  const saveMutation = useDocenteTareaSave(cursoId);
  const rubrosQuery = useCursoRubros(cursoId);
  const [titulo, setTitulo] = useState(tarea?.titulo ?? "");
  const [instrucciones, setInstrucciones] = useState(tarea?.instrucciones ?? "");
  const [rubroId, setRubroId] = useState(tarea ? String(tarea.rubro_id) : "");
  const [puntaje, setPuntaje] = useState(
    tarea ? String(tarea.puntaje_maximo) : "",
  );
  const [fechaLimite, setFechaLimite] = useState(
    tarea ? toDateTimeLocal(tarea.fecha_limite) : "",
  );
  const [aceptaTardias, setAceptaTardias] = useState(tarea?.acepta_tardias ?? false);
  const [error, setError] = useState("");
  const camposBloqueados = tarea?.estado === "publicada";

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tituloNormalizado = titulo.trim();
    const rubro = Number(rubroId);
    const puntajeNumero = Number(puntaje);

    if (!tituloNormalizado) {
      setError("El título es obligatorio.");
      return;
    }
    if (!Number.isSafeInteger(rubro) || rubro < 1) {
      setError("Selecciona el rubro de evaluación.");
      return;
    }
    if (
      !Number.isFinite(puntajeNumero) ||
      puntajeNumero <= 0 ||
      puntajeNumero > 999.99 ||
      Math.round(puntajeNumero * 100) !== puntajeNumero * 100
    ) {
      setError("El puntaje máximo debe ser mayor que 0 y tener hasta dos decimales.");
      return;
    }
    if (!fechaLimite) {
      setError("La fecha límite es obligatoria.");
      return;
    }
    const fecha = new Date(fechaLimite);
    if (Number.isNaN(fecha.getTime())) {
      setError("La fecha límite no es válida.");
      return;
    }

    setError("");
    try {
      const saved = await saveMutation.mutateAsync({
        tarea,
        payload: {
          titulo: tituloNormalizado,
          instrucciones: instrucciones.trim() ? instrucciones : null,
          rubro_id: rubro,
          puntaje_maximo: puntajeNumero,
          fecha_limite: fecha.toISOString(),
          acepta_tardias: aceptaTardias,
        },
      });
      onSaved?.(saved);
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo guardar la tarea."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-tarea-dialog-title"
      title={tarea ? "Editar tarea" : "Crear tarea"}
      description={
        tarea
          ? "Actualiza los datos de la tarea."
          : "La tarea se crea como borrador y los alumnos no la ven."
      }
      onClose={onClose}
      busy={saveMutation.isPending}
    >
      <form className="course-sections-form" onSubmit={submit}>
        {camposBloqueados && (
          <p className="course-tarea-blocked-note" role="status">
            El rubro y el puntaje máximo están bloqueados porque la tarea ya está publicada.
          </p>
        )}
        <label>
          Título <span aria-hidden="true">*</span>
          <input
            required
            maxLength={150}
            value={titulo}
            onChange={(event) => { setTitulo(event.target.value); setError(""); }}
            placeholder="Ej. Investigación de la unidad"
          />
        </label>
        <label>
          Rubro <span aria-hidden="true">*</span>
          <select
            required
            disabled={camposBloqueados || rubrosQuery.isPending}
            value={rubroId}
            onChange={(event) => { setRubroId(event.target.value); setError(""); }}
          >
            <option value="">Selecciona un rubro</option>
            {rubrosQuery.data?.rubros.map((rubro) => (
              <option key={rubro.id} value={rubro.id}>
                {rubro.nombre} ({rubro.porcentaje}%)
              </option>
            ))}
          </select>
        </label>
        {rubrosQuery.error && (
          <CursoStatusMessage tone="alert">
            {rubrosQuery.error instanceof Error
              ? rubrosQuery.error.message
              : "No se pudieron cargar los rubros."}
          </CursoStatusMessage>
        )}
        <label>
          Puntaje máximo <span aria-hidden="true">*</span>
          <input
            required
            type="number"
            min="0.01"
            max="999.99"
            step="0.01"
            disabled={camposBloqueados}
            value={puntaje}
            onChange={(event) => { setPuntaje(event.target.value); setError(""); }}
            placeholder="Ej. 10"
          />
        </label>
        <label>
          Fecha límite <span aria-hidden="true">*</span>
          <input
            required
            type="datetime-local"
            value={fechaLimite}
            onChange={(event) => { setFechaLimite(event.target.value); setError(""); }}
          />
        </label>
        <label>
          Instrucciones
          <textarea
            maxLength={100000}
            rows={7}
            value={instrucciones}
            onChange={(event) => { setInstrucciones(event.target.value); setError(""); }}
            placeholder="Agrega indicaciones para la entrega."
          />
        </label>
        <label className="course-tarea-checkbox">
          <input
            type="checkbox"
            checked={aceptaTardias}
            onChange={(event) => setAceptaTardias(event.target.checked)}
          />
          Aceptar entregas tardías
        </label>
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" disabled={saveMutation.isPending} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={
              saveMutation.isPending ||
              rubrosQuery.isPending ||
              rubrosQuery.data?.rubros.length === 0
            }
          >
            <Save aria-hidden="true" /> {saveMutation.isPending ? "Guardando..." : "Guardar tarea"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
