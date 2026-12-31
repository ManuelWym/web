import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { getAlumnoCalificacionCurso } from "@/features/alumno/services/AlumnoCalificacionCursoService";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import "./AlumnoCalificacionCursoPanel.css";

interface AlumnoCalificacionCursoPanelProps {
  cursoId: number;
}

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

const scoreFormatter = new Intl.NumberFormat("es-MX", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function AlumnoCalificacionCursoPanel({
  cursoId,
}: AlumnoCalificacionCursoPanelProps) {
  const query = useQuery({
    queryKey: ["alumno", "cursos", cursoId, "mi-calificacion"],
    queryFn: () => getAlumnoCalificacionCurso(cursoId),
    enabled: Number.isSafeInteger(cursoId) && cursoId > 0,
  });
  const calificacion = query.data?.data;

  return (
    <section
      className="alumno-calificacion-curso"
      aria-labelledby="alumno-calificacion-curso-title"
    >
      <header className="alumno-calificacion-curso-heading">
        <div>
          <span className="course-eyebrow">RESULTADOS</span>
          <h2 id="alumno-calificacion-curso-title">Mi calificación</h2>
          <p>Consulta tus resultados publicados en los rubros y actividades del curso.</p>
        </div>
      </header>

      {query.isPending ? (
        <CursoStatusMessage tone="loading">
          Cargando tus calificaciones…
        </CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="alert">
          {query.error instanceof Error
            ? query.error.message
            : "No se pudieron cargar tus calificaciones."}
        </CursoStatusMessage>
      ) : calificacion ? (
        <>
          <div className="alumno-calificacion-curso-summary">
            <div>
              <span>Calificación del curso</span>
              <strong>
                {calificacion.calificacion === null
                  ? "Sin calificaciones aún"
                  : scoreFormatter.format(calificacion.calificacion)}
              </strong>
            </div>
            <span className={`alumno-calificacion-tipo ${calificacion.tipo}`}>
              Calificación {calificacion.tipo}
            </span>
          </div>

          <h3 className="alumno-calificacion-subtitle">Calificación por rubro</h3>
          <div className="alumno-calificacion-table-wrap">
            <table className="alumno-calificacion-table">
              <thead>
                <tr>
                  <th scope="col">Rubro</th>
                  <th scope="col">Porcentaje</th>
                  <th scope="col">Calificación</th>
                </tr>
              </thead>
              <tbody>
                {calificacion.rubros.map((rubro) => (
                  <tr key={rubro.id}>
                    <td>{rubro.nombre}</td>
                    <td>{rubro.porcentaje}%</td>
                    <td>
                      {rubro.calificacion === null
                        ? "Sin calificación"
                        : scoreFormatter.format(rubro.calificacion)}
                    </td>
                  </tr>
                ))}
                {calificacion.rubros.length === 0 && (
                  <tr>
                    <td colSpan={3} className="alumno-calificacion-empty">
                      Aún no hay rubros de evaluación.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <h3 className="alumno-calificacion-subtitle">Actividades calificadas</h3>
          <div className="alumno-calificacion-table-wrap">
            <table className="alumno-calificacion-table">
              <thead>
                <tr>
                  <th scope="col">Actividad</th>
                  <th scope="col">Rubro</th>
                  <th scope="col">Puntaje</th>
                  <th scope="col">Comentarios del docente</th>
                  <th scope="col">Fecha de publicación</th>
                </tr>
              </thead>
              <tbody>
                {calificacion.actividades.map((actividad) => (
                  <tr key={actividad.id}>
                    <td>
                      <strong>
                        {actividad.tipo === "tarea" ? (
                          <Link
                            className="alumno-calificacion-actividad-link"
                            to={`/alumno/tareas/${actividad.id}`}
                          >
                            {actividad.titulo}
                          </Link>
                        ) : (
                          actividad.titulo
                        )}
                      </strong>
                      <small>{actividad.tipo}</small>
                    </td>
                    <td>
                      {calificacion.rubros.find((rubro) => rubro.id === actividad.rubro_id)?.nombre
                        ?? actividad.rubro_id}
                    </td>
                    <td>
                      {actividad.calificada && actividad.puntaje !== null
                        ? `${actividad.puntaje} / ${actividad.puntaje_maximo}`
                        : "Sin publicar"}
                    </td>
                    <td>{actividad.calificada ? actividad.comentarios || "—" : "—"}</td>
                    <td>{actividad.calificada ? formatDate(actividad.publicada_en) : "—"}</td>
                  </tr>
                ))}
                {calificacion.actividades.length === 0 && (
                  <tr>
                    <td colSpan={5} className="alumno-calificacion-empty">
                      Aún no hay actividades para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  );
}
