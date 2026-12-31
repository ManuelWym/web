import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router";
import { DocenteTareaEntregasPanel } from "@/features/docente/components/DocenteTareaEntregasPanel";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoTareaDetalle } from "@/features/shared/hooks/useCursoTareas";
import { useCurso } from "@/features/shared/hooks/useCurso";

export function DocenteTareaEntregasPage() {
  const { tareaId: tareaIdParam } = useParams();
  const parsedId = Number(tareaIdParam);
  const tareaId = Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : null;
  const tareaQuery = useCursoTareaDetalle(tareaId, "docente");
  const tarea = tareaQuery.data ?? null;
  const cursoQuery = useCurso(tarea ? String(tarea.curso_id) : undefined);
  const curso = cursoQuery.query.data ?? null;

  return (
    <CursoPageLayout variant="detail">
      {tarea ? (
        <Link to={`/docente/tareas/${tarea.id}`} className="course-back">
          <ArrowLeft size={16} aria-hidden="true" /> Volver al detalle de la tarea
        </Link>
      ) : (
        <Link to="/docente" className="course-back">
          <ArrowLeft size={16} aria-hidden="true" /> Volver a mis cursos
        </Link>
      )}

      {tareaId === null ? (
        <CursoStatusMessage tone="error">
          El identificador de la tarea no es válido.
        </CursoStatusMessage>
      ) : tareaQuery.isPending ? (
        <CursoStatusMessage tone="loading">
          Cargando la tarea…
        </CursoStatusMessage>
      ) : tareaQuery.error ? (
        <CursoStatusMessage tone="error">
          {tareaQuery.error instanceof Error
            ? tareaQuery.error.message
            : "No se pudo cargar la tarea."}
        </CursoStatusMessage>
      ) : tarea ? (
        <>
          <CursoPageHeader
            eyebrow="ENTREGAS DE LA TAREA"
            title={tarea.titulo}
            description={curso
              ? `${curso.nombre} · Grupo ${curso.grupo.nombre}`
              : "Entregas de los alumnos"}
          />
          <DocenteTareaEntregasPanel
            tareaId={tarea.id}
            puntajeMaximo={tarea.puntaje_maximo}
          />
        </>
      ) : null}
    </CursoPageLayout>
  );
}
