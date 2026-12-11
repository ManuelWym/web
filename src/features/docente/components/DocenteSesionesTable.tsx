import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import { DocenteAsistenciaAlumnosPorcentaje } from "@/features/docente/components/DocenteAsistenciaAlumnosPorcentaje";
import { DocenteAsistenciaAreaGradientChart } from "@/features/docente/components/DocenteAsistenciaAreaGradientChart";
import { getResumenAsistenciaCurso } from "@/features/docente/services/DocenteAsistenciaService";
import { useDocenteSesiones } from "@/features/docente/hooks/useDocenteSesiones";
import type { SesionClaseResource } from "@/features/docente/types/AsistenciaResource";
import type { DocenteSesionesTableProps } from "@/features/docente/types/DocenteSesionesTable";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

const fechaFormatter = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" });
const porcentajeFormatter = new Intl.NumberFormat("es-MX", {
  style: "percent",
  maximumFractionDigits: 1,
});

interface ConteoAsistenciaSesion {
  asistencias: number;
  asistenciasContables: number;
}

function getFechaTimestamp(fecha: string): number | null {
  const timestamp = Date.parse(fecha);
  return Number.isNaN(timestamp) ? null : timestamp;
}

function formatFecha(fecha: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(fecha);

  return Number.isNaN(date.getTime()) ? fecha : fechaFormatter.format(date);
}

function compareSesionesRecientes(a: SesionClaseResource, b: SesionClaseResource): number {
  const fechaA = getFechaTimestamp(a.fecha);
  const fechaB = getFechaTimestamp(b.fecha);

  if (fechaA === null) return fechaB === null ? 0 : 1;
  if (fechaB === null) return -1;
  return fechaB - fechaA;
}

export function DocenteSesionesTable({ cursoId }: DocenteSesionesTableProps) {
  const navigate = useNavigate();
  const { sesiones, loading: cargandoSesiones, error: errorSesiones } = useDocenteSesiones(cursoId);
  const resumenQuery = useQuery({
    queryKey: ["docente", "cursos", cursoId, "asistencia"],
    queryFn: () => getResumenAsistenciaCurso(cursoId),
    enabled: cursoId > 0,
  });
  const sesionesOrdenadas = useMemo(
    () => [...sesiones].sort(compareSesionesRecientes),
    [sesiones],
  );
  const registrosGrafica = useMemo(
    () => (resumenQuery.data?.alumnos ?? []).flatMap((alumno) => alumno.historial),
    [resumenQuery.data],
  );
  const conteosPorSesion = useMemo(() => {
    const conteos = new Map<string, ConteoAsistenciaSesion>();

    for (const alumno of resumenQuery.data?.alumnos ?? []) {
      for (const registro of alumno.historial) {
        let conteo = conteos.get(registro.sesion_id);
        if (!conteo) {
          conteo = { asistencias: 0, asistenciasContables: 0 };
          conteos.set(registro.sesion_id, conteo);
        }

        if (registro.estado !== "justificado") {
          conteo.asistenciasContables += 1;
        }
        if (registro.estado === "presente" || registro.estado === "retardo") {
          conteo.asistencias += 1;
        }
      }
    }

    return conteos;
  }, [resumenQuery.data]);
  const cargando = cargandoSesiones || resumenQuery.isPending;
  const error = errorSesiones || (resumenQuery.error
    ? getErrorMessage(resumenQuery.error, "No se pudieron cargar los porcentajes de asistencia.")
    : "");

  return (
    <section className="space-y-6" aria-label="Asistencia del curso">
      <CursoPageHeader
        eyebrow="ASISTENCIA"
        title="Sesiones del curso"
        description="Consulta las sesiones registradas, ordenadas de la más reciente a la más antigua."
      />

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => navigate(`/docente/cursos/${cursoId}/asistencia/nueva`)}
        >
          <Plus aria-hidden="true" /> Tomar asistencia
        </Button>
      </div>

      {cargando ? (
        <p role="status" className="text-sm text-muted-foreground">
          Cargando sesiones y porcentajes de asistencia...
        </p>
      ) : error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto border-y border-border">
            <table className="w-full border-collapse bg-card text-left text-sm" aria-label="Sesiones del curso">
              <thead className="bg-[var(--uas-blue)] text-white">
                <tr>
                  <th scope="col" className="whitespace-nowrap border-b border-border px-3 py-3 font-semibold">
                    Fecha
                  </th>
                  <th scope="col" className="border-b border-border px-3 py-3 font-semibold">
                    Tema
                  </th>
                  <th scope="col" className="whitespace-nowrap border-b border-border px-3 py-3 font-semibold">
                    Porcentaje de asistencia
                  </th>
                  <th scope="col" className="w-16 border-b border-border px-3 py-3 text-center font-semibold">
                    Editar
                  </th>
                </tr>
              </thead>
              <tbody>
                {sesionesOrdenadas.map((sesion) => {
                  const conteo = conteosPorSesion.get(sesion.id);
                  const porcentaje = conteo && conteo.asistenciasContables > 0
                    ? porcentajeFormatter.format(
                        conteo.asistencias / conteo.asistenciasContables,
                      )
                    : "—";

                  return (
                    <tr key={sesion.id} className="hover:bg-muted">
                      <td className="whitespace-nowrap border-b border-border px-3 py-3">
                        {formatFecha(sesion.fecha)}
                      </td>
                      <td className="border-b border-border px-3 py-3">
                        {sesion.tema ?? "Sin tema"}
                      </td>
                      <td className="whitespace-nowrap border-b border-border px-3 py-3">
                        {porcentaje}
                      </td>
                      <td className="border-b border-border px-3 py-2 text-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Editar asistencia del ${formatFecha(sesion.fecha)}`}
                          title="Editar sesión"
                          onClick={() => navigate(
                            `/docente/cursos/${cursoId}/asistencia/${encodeURIComponent(sesion.id)}/editar`,
                          )}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {sesionesOrdenadas.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                      No hay sesiones registradas para este curso.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {resumenQuery.data && (
            <DocenteAsistenciaAlumnosPorcentaje
              alumnos={resumenQuery.data.alumnos}
            />
          )}
          {resumenQuery.data && (
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <DocenteAsistenciaAreaGradientChart
                registros={registrosGrafica}
                sesiones={sesiones}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
