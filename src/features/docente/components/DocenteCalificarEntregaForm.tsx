import { useState, type SubmitEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDocenteTareaCalificacion } from "@/features/docente/hooks/useDocenteTareaCalificacion";
import type { DocenteTareaCalificacionResource } from "@/features/docente/types/DocenteTareaEntregas";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";
import "./DocenteCalificarEntregaForm.css";

interface DocenteCalificarEntregaFormProps {
  actividadId: number;
  alumnoId: number;
  calificacion: DocenteTareaCalificacionResource | null;
}

const puntajes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function getInitialPuntaje(calificacion: DocenteTareaCalificacionResource | null) {
  const savedScore = calificacion ? Number(calificacion.puntaje) : NaN;
  return Number.isInteger(savedScore) && savedScore >= 1 && savedScore <= 10
    ? savedScore
    : null;
}

export function DocenteCalificarEntregaForm({
  actividadId,
  alumnoId,
  calificacion,
}: DocenteCalificarEntregaFormProps) {
  const [puntaje, setPuntaje] = useState<number | null>(() =>
    getInitialPuntaje(calificacion),
  );
  const [comentarios, setComentarios] = useState(() =>
    calificacion?.comentarios ?? "",
  );
  const [error, setError] = useState("");
  const mutation = useDocenteTareaCalificacion(actividadId);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (puntaje === null) {
      setError("Selecciona un puntaje del 1 al 10.");
      return;
    }

    setError("");
    try {
      await mutation.mutateAsync({
        alumnoId,
        payload: {
          puntaje,
          comentarios: comentarios.trim() || undefined,
        },
      });
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo guardar la calificación."));
    }
  };

  return (
    <section className="docente-calificar-entrega" aria-labelledby="docente-calificar-entrega-title">
      <h2 id="docente-calificar-entrega-title">Calificar tarea</h2>
      <form onSubmit={submit}>
        <fieldset className="docente-calificar-puntajes" disabled={mutation.isPending}>
          <legend>Selecciona la calificación</legend>
          <div className="docente-calificar-puntajes-options">
            {puntajes.map((opcion) => (
              <label
                key={opcion}
                className={puntaje === opcion ? "selected" : ""}
              >
                <input
                  type="radio"
                  name="puntaje"
                  value={opcion}
                  checked={puntaje === opcion}
                  onChange={() => {
                    setPuntaje(opcion);
                    setError("");
                  }}
                />
                <span>{opcion}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="docente-calificar-comentario">
          Comentario (opcional):
          <textarea
            rows={4}
            maxLength={10000}
            value={comentarios}
            disabled={mutation.isPending}
            onChange={(event) => {
              setComentarios(event.target.value);
              setError("");
            }}
            placeholder="Escribe un comentario sobre el trabajo del alumno."
          />
        </label>

        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="docente-calificar-actions">
          <Button type="submit" disabled={mutation.isPending}>
            <Save aria-hidden="true" />
            {mutation.isPending ? "Guardando..." : "Guardar calificación"}
          </Button>
        </div>
      </form>
    </section>
  );
}
