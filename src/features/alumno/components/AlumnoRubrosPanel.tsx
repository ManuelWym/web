import { AlumnoCalificacionCursoPanel } from "@/features/alumno/components/AlumnoCalificacionCursoPanel";
import { CursoRubrosView } from "@/features/shared/components/CursoRubrosView";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoRubros } from "@/features/shared/hooks/useCursoRubros";

interface AlumnoRubrosPanelProps {
  cursoId: number;
}

export function AlumnoRubrosPanel({ cursoId }: AlumnoRubrosPanelProps) {
  const query = useCursoRubros(cursoId);

  if (query.isPending) {
    return <CursoStatusMessage tone="loading">Cargando rubros de evaluación…</CursoStatusMessage>;
  }
  if (query.error) {
    return (
      <CursoStatusMessage tone="error">
        {query.error instanceof Error ? query.error.message : "No se pudieron cargar los rubros."}
      </CursoStatusMessage>
    );
  }
  if (!query.data) return null;

  return (
    <>
      <CursoRubrosView data={query.data} />
      <AlumnoCalificacionCursoPanel cursoId={cursoId} />
    </>
  );
}
