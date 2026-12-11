import { useQuery } from "@tanstack/react-query";
import { DocenteAsistenciaAreaChart } from "@/features/docente/components/DocenteAsistenciaAreaChart";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { getMiAsistenciaCurso } from "@/features/alumno/services/AlumnoAsistenciaService";
import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";
import "@/features/shared/components/CursoAlumnosPanel.css";

interface AlumnoAsistenciaHistorialProps {
  cursoId: number;
}

const fechaFormatter = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" });
const porcentajeFormatter = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 1,
});

const estadoEtiquetas: Record<EstadoAsistencia, string> = {
  presente: "Presente",
  ausente: "Ausente",
  retardo: "Retardo",
  justificado: "Justificado",
};

const estadoClases: Record<EstadoAsistencia, string> = {
  presente: "bg-emerald-100 text-emerald-800",
  ausente: "bg-rose-100 text-rose-800",
  retardo: "bg-amber-100 text-amber-800",
  justificado: "bg-sky-100 text-sky-800",
};

function formatFecha(fecha: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(fecha);

  return Number.isNaN(date.getTime()) ? fecha : fechaFormatter.format(date);
}

export function AlumnoAsistenciaHistorial({ cursoId }: AlumnoAsistenciaHistorialProps) {
  const query = useQuery({
    queryKey: ["alumno", "cursos", cursoId, "mi-asistencia"],
    queryFn: () => getMiAsistenciaCurso(cursoId),
    enabled: Number.isSafeInteger(cursoId) && cursoId > 0,
  });

  return (
    <section className="course-students space-y-5" aria-labelledby="alumno-asistencia-title">
      <header className="course-students-heading">
        <div>
          <h2 id="alumno-asistencia-title">Mi asistencia</h2>
          <p>Consulta tu porcentaje y el historial de sesiones de este curso.</p>
        </div>
      </header>

      {query.isPending ? (
        <CursoStatusMessage tone="loading">Cargando tu historial de asistencia...</CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="alert">
          {query.error instanceof Error
            ? query.error.message
            : "No se pudo cargar tu historial de asistencia."}
        </CursoStatusMessage>
      ) : query.data ? (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-md border border-border p-3">
              <dt className="text-sm text-muted-foreground">Porcentaje de asistencia</dt>
              <dd className="mt-1 font-semibold">
                {query.data.porcentaje === null
                  ? "Sin sesiones contabilizadas"
                  : `${porcentajeFormatter.format(query.data.porcentaje)}%`}
              </dd>
            </div>
            <div className="rounded-md border border-border p-3">
              <dt className="text-sm text-muted-foreground">Presentes</dt>
              <dd className="mt-1 font-semibold">{query.data.presentes}</dd>
            </div>
            <div className="rounded-md border border-border p-3">
              <dt className="text-sm text-muted-foreground">Retardos</dt>
              <dd className="mt-1 font-semibold">{query.data.retardos}</dd>
            </div>
            <div className="rounded-md border border-border p-3">
              <dt className="text-sm text-muted-foreground">Ausencias</dt>
              <dd className="mt-1 font-semibold">{query.data.ausencias}</dd>
            </div>
            <div className="rounded-md border border-border p-3">
              <dt className="text-sm text-muted-foreground">Justificadas</dt>
              <dd className="mt-1 font-semibold">{query.data.justificadas}</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <DocenteAsistenciaAreaChart
              estados={query.data.sesiones.map((sesion) => sesion.estado)}
              titulo="Estadísticas de mi asistencia"
              descripcion="Distribución de tus estados de asistencia en las sesiones del curso."
            />
          </div>

          <div className="course-table-wrap">
            <table className="course-table" aria-label="Historial de asistencia del alumno">
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">Tema</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Observación</th>
                </tr>
              </thead>
              <tbody>
                {query.data.sesiones.map((sesion) => (
                  <tr key={sesion.sesion_id}>
                    <td>{formatFecha(sesion.fecha)}</td>
                    <td>{sesion.tema ?? "Sin tema"}</td>
                    <td>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estadoClases[sesion.estado]}`}>
                        {estadoEtiquetas[sesion.estado]}
                      </span>
                    </td>
                    <td>{sesion.observacion?.trim() || "—"}</td>
                  </tr>
                ))}
                {query.data.sesiones.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted-foreground">
                      No hay registros de asistencia para este curso.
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
