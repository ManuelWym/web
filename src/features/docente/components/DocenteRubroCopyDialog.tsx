import { useState, type SubmitEvent } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteRubroCopy } from "@/features/docente/hooks/useDocenteRubros";
import {
  RubroCopyConfirmationError,
} from "@/features/docente/services/DocenteRubroService";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useMisCursos } from "@/features/shared/hooks/useMisCursos";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteRubroCopyDialogProps {
  cursoId: number;
  onClose: () => void;
}

export function DocenteRubroCopyDialog({
  cursoId,
  onClose,
}: DocenteRubroCopyDialogProps) {
  const cursosQuery = useMisCursos();
  const copyMutation = useDocenteRubroCopy(cursoId);
  const [cursoOrigenId, setCursoOrigenId] = useState("");
  const [confirmCount, setConfirmCount] = useState<number | null>(null);
  const [error, setError] = useState("");
  const cursosOrigen = cursosQuery.todosLosGrupos
    .flatMap(({ cursos }) => cursos)
    .filter((curso) => curso.id !== cursoId);

  const copy = async (confirmar: boolean) => {
    const id = Number(cursoOrigenId);
    if (!Number.isSafeInteger(id) || id < 1) {
      setError("Selecciona el curso del que quieres copiar los rubros.");
      return;
    }

    setError("");
    try {
      await copyMutation.mutateAsync({ cursoOrigenId: id, confirmar });
      onClose();
    } catch (copyError) {
      if (copyError instanceof RubroCopyConfirmationError) {
        setConfirmCount(copyError.cantidad);
      } else {
        setError(getErrorMessage(copyError, "No se pudieron copiar los rubros."));
      }
    }
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void copy(false);
  };

  if (confirmCount !== null) {
    return (
      <DocenteCursoDialog
        titleId="course-rubro-copy-confirm-title"
        title="Reemplazar rubros actuales"
        description="El curso destino ya tiene rubros."
        onClose={onClose}
        confirm
        busy={copyMutation.isPending}
      >
        <p>
          El curso destino tiene <strong>{confirmCount} rubros</strong>.
          Al confirmar, serán reemplazados por los rubros del curso seleccionado.
        </p>
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" disabled={copyMutation.isPending} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" disabled={copyMutation.isPending} onClick={() => void copy(true)}>
            <Copy aria-hidden="true" /> {copyMutation.isPending ? "Copiando..." : "Reemplazar rubros"}
          </Button>
        </div>
      </DocenteCursoDialog>
    );
  }

  return (
    <DocenteCursoDialog
      titleId="course-rubro-copy-title"
      title="Copiar rubros"
      description="Se copiarán solo los nombres y porcentajes de otro curso propio."
      onClose={onClose}
      busy={copyMutation.isPending}
    >
      <form className="course-sections-form" onSubmit={submit}>
        {cursosQuery.query.isPending ? (
          <CursoStatusMessage tone="loading">Cargando tus cursos…</CursoStatusMessage>
        ) : cursosQuery.query.error ? (
          <CursoStatusMessage tone="alert">
            {cursosQuery.query.error instanceof Error
              ? cursosQuery.query.error.message
              : "No se pudieron cargar tus cursos."}
          </CursoStatusMessage>
        ) : (
          <label>
            Curso de origen <span aria-hidden="true">*</span>
            <select
              required
              value={cursoOrigenId}
              onChange={(event) => { setCursoOrigenId(event.target.value); setError(""); }}
            >
              <option value="">Selecciona un curso</option>
              {cursosOrigen.map((curso) => (
                <option key={curso.id} value={curso.id}>
                  {curso.nombre} · Grupo {curso.grupo.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
        {cursosOrigen.length === 0 && !cursosQuery.query.isPending && !cursosQuery.query.error && (
          <CursoStatusMessage tone="alert">
            No tienes otro curso desde el que copiar rubros.
          </CursoStatusMessage>
        )}
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" disabled={copyMutation.isPending} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={
              copyMutation.isPending ||
              cursosQuery.query.isPending ||
              cursosOrigen.length === 0
            }
          >
            <Copy aria-hidden="true" /> {copyMutation.isPending ? "Copiando..." : "Copiar rubros"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
