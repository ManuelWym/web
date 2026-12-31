import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Download, FileText, UserRound } from "lucide-react";
import { Link, useParams } from "react-router";
import { AlumnoEntregaPanel } from "@/features/alumno/components/AlumnoEntregaPanel";
import { getAlumnoCalificacionCurso } from "@/features/alumno/services/AlumnoCalificacionCursoService";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCurso } from "@/features/shared/hooks/useCurso";
import { useCursoTareaDetalle, useCursoTareas } from "@/features/shared/hooks/useCursoTareas";
import { getEditorText } from "@/features/shared/utils/CursoTextUtils";
import "./AlumnoTareaDetailPage.css";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeStyle: "short",
});

function formatDate(value: string | null | undefined): string {
  if (!value) return "No disponible";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No disponible" : dateFormatter.format(date);
}

export function AlumnoTareaDetailPage() {
  const { tareaId: tareaIdParam } = useParams();
  const parsedId = Number(tareaIdParam);
  const tareaId = Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : null;
  const tareaQuery = useCursoTareaDetalle(tareaId, "alumno");
  const tarea = tareaQuery.data ?? null;
  const cursoQuery = useCurso(tarea ? String(tarea.curso_id) : undefined);
  const calificacionQuery = useQuery({
    queryKey: ["alumno", "cursos", tarea?.curso_id ?? 0, "mi-calificacion"],
    queryFn: () => {
      if (!tarea) {
        throw new Error("No se pudo identificar el curso de la tarea.");
      }
      return getAlumnoCalificacionCurso(tarea.curso_id);
    },
    enabled: tarea !== null,
  });
  const tareasQuery = useCursoTareas(
    tarea?.curso_id ?? 0,
    "",
    "alumno",
    tarea !== null,
  );
  const miEstado = tareasQuery.data?.find((item) => item.id === tareaId)?.mi_estado;
  const tareaConEstado = tarea ? { ...tarea, mi_estado: miEstado ?? tarea.mi_estado } : null;
  const curso = cursoQuery.query.data ?? null;
  const calificacionActividad = calificacionQuery.data?.data.actividades.find(
    (actividad) => actividad.id === tarea?.id,
  );
  const returnTo = tarea
    ? `/alumno/cursos/${tarea.curso_id}?tab=tareas`
    : "/alumno";

  return (
    <CursoPageLayout variant="detail">
      <Link to={returnTo} className="course-back">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a tareas
      </Link>

      {tareaId === null ? (
        <CursoStatusMessage tone="error">El identificador de la tarea no es válido.</CursoStatusMessage>
      ) : tareaQuery.isPending ? (
        <CursoStatusMessage tone="loading">Cargando detalle de la tarea…</CursoStatusMessage>
      ) : tareaQuery.error ? (
        <CursoStatusMessage tone="error">
          {tareaQuery.error instanceof Error
            ? tareaQuery.error.message
            : "No se pudo cargar la tarea."}
        </CursoStatusMessage>
      ) : tareaConEstado ? (
        <>
          <CursoPageHeader
            eyebrow="TAREA"
            title={tareaConEstado.titulo}
            description={curso
              ? `${curso.nombre} · Grupo ${curso.grupo.nombre}`
              : "Detalle de la tarea"}
          />

          <div className="alumno-tarea-detail-grid">
            <div className="alumno-tarea-detail-main">
              <section className="alumno-tarea-detail-section" aria-labelledby="task-description-title">
                <h2 id="task-description-title">Descripción</h2>
                {tareaConEstado.instrucciones ? (
                  <p>{getEditorText(tareaConEstado.instrucciones)}</p>
                ) : (
                  <p className="alumno-tarea-detail-empty">Esta tarea no tiene descripción.</p>
                )}
              </section>

              <section className="alumno-tarea-detail-section" aria-labelledby="task-material-title">
                <h2 id="task-material-title">
                  <FileText aria-hidden="true" /> Material didáctico
                </h2>
                {tareaConEstado.archivos_apoyo?.length ? (
                  <ul className="alumno-tarea-material-list">
                    {tareaConEstado.archivos_apoyo.map((archivo) =>
                      archivo.url ? (
                        <li key={archivo.id}>
                          <a href={archivo.url} target="_blank" rel="noreferrer">
                            <Download aria-hidden="true" />
                            {archivo.nombre_original}
                          </a>
                        </li>
                      ) : (
                        <li key={archivo.id}>
                          <FileText aria-hidden="true" />
                          {archivo.nombre_original}
                        </li>
                      ),
                    )}
                  </ul>
                ) : (
                  <p className="alumno-tarea-detail-empty">
                    No hay material didáctico adjunto.
                  </p>
                )}
              </section>

              <AlumnoEntregaPanel tarea={tareaConEstado} />
            </div>

            <div className="alumno-tarea-detail-sidebar">
              <section className="alumno-tarea-calificacion" aria-labelledby="task-grade-title">
                <h2 id="task-grade-title">Calificación</h2>
                {calificacionQuery.isPending ? (
                  <p className="alumno-tarea-grade-pending">Cargando calificación…</p>
                ) : calificacionQuery.error ? (
                  <CursoStatusMessage tone="alert">
                    {calificacionQuery.error instanceof Error
                      ? calificacionQuery.error.message
                      : "No se pudo cargar la calificación."}
                  </CursoStatusMessage>
                ) : calificacionActividad?.calificada &&
                  calificacionActividad.puntaje !== null ? (
                  <p className="alumno-tarea-grade-score">
                    {calificacionActividad.puntaje} / {calificacionActividad.puntaje_maximo}
                  </p>
                ) : (
                  <p className="alumno-tarea-grade-pending">Pendiente de calificar</p>
                )}
              </section>

              <aside className="alumno-tarea-detail-side" aria-label="Información de la tarea">
                <dl>
                  <div>
                    <dt><UserRound aria-hidden="true" /> Profesor</dt>
                    <dd>{curso?.docente?.nombre ?? "No disponible"}</dd>
                  </div>
                  <div>
                    <dt><CalendarDays aria-hidden="true" /> Fecha límite</dt>
                    <dd>{formatDate(tareaConEstado.fecha_limite)}</dd>
                  </div>
                </dl>
                <p>
                  Puntaje máximo: <strong>{tareaConEstado.puntaje_maximo}</strong>
                </p>
                <p>
                  Entregas tardías:{" "}
                  <strong>{tareaConEstado.acepta_tardias ? "Sí" : "No"}</strong>
                </p>
              </aside>
            </div>
          </div>
        </>
      ) : null}
    </CursoPageLayout>
  );
}
