import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { DocenteTomarAsistenciaForm } from "@/features/docente/components/DocenteTomarAsistenciaForm";
import { getSesionClase } from "@/features/docente/services/DocenteAsistenciaService";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";

export function DocenteTomarAsistenciaPage() {
  const { cursoId: cursoIdParam, sesionId } = useParams();
  const navigate = useNavigate();
  const parsedCursoId = Number(cursoIdParam);
  const cursoId = Number.isSafeInteger(parsedCursoId) && parsedCursoId > 0
    ? parsedCursoId
    : null;
  const editando = sesionId !== undefined;
  const sesionQuery = useQuery({
    queryKey: ["docente", "sesiones", sesionId],
    queryFn: () => {
      if (!sesionId) throw new Error("No se encontró el identificador de la sesión.");
      return getSesionClase(sesionId);
    },
    enabled: editando && cursoId !== null,
  });
  const sesion = sesionQuery.data ?? null;
  const returnTo = cursoId === null
    ? "/docente"
    : `/docente/cursos/${cursoId}?tab=asistencia`;
  const sesionDeOtroCurso = sesion !== null && sesion.curso_id !== String(cursoId);

  return (
    <CursoPageLayout variant="detail">
      <Link to={returnTo} className="course-back">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a sesiones
      </Link>

      {cursoId === null ? (
        <CursoStatusMessage tone="error">
          El identificador del curso no es válido.
        </CursoStatusMessage>
      ) : editando && sesionQuery.isPending ? (
        <CursoStatusMessage tone="loading">Cargando la sesión...</CursoStatusMessage>
      ) : editando && sesionQuery.error ? (
        <CursoStatusMessage tone="error">
          {sesionQuery.error instanceof Error
            ? sesionQuery.error.message
            : "No se pudo cargar la sesión."}
        </CursoStatusMessage>
      ) : editando && !sesion ? (
        <CursoStatusMessage tone="error">No se encontró la sesión.</CursoStatusMessage>
      ) : sesionDeOtroCurso ? (
        <CursoStatusMessage tone="error">
          La sesión no pertenece al curso seleccionado.
        </CursoStatusMessage>
      ) : (
        <>
          <CursoPageHeader
            eyebrow="ASISTENCIA"
            title={editando ? "Editar sesión" : "Tomar asistencia"}
            description={editando
              ? "Actualiza el tema o el estado de asistencia de los alumnos."
              : "Registra la fecha, el tema y el estado de asistencia de los alumnos activos."}
          />
          <DocenteTomarAsistenciaForm
            cursoId={cursoId}
            sesion={sesion}
            onCancel={() => navigate(returnTo)}
            onSaved={() => navigate(returnTo, { replace: true })}
          />
        </>
      )}
    </CursoPageLayout>
  );
}
