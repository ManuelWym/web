import { useState, type SubmitEvent } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getCursoCalificaciones } from "@/features/shared/services/CursoCalificacionesService";
import type {
  CursoCalificacionesFiltros,
  CursoCalificacionesOrden,
} from "@/features/shared/types/CursoCalificaciones";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import "./DocenteCalificacionesCursoPanel.css";

const ALUMNOS_POR_PAGINA = 10;

interface DocenteCalificacionesCursoPanelProps {
  cursoId: number;
}

export function DocenteCalificacionesCursoPanel({
  cursoId,
}: DocenteCalificacionesCursoPanelProps) {
  const [buscar, setBuscar] = useState("");
  const [orden, setOrden] = useState<CursoCalificacionesOrden>("nombre");
  const [paginacion, setPaginacion] = useState({ cursoId, pagina: 1 });
  const [filtros, setFiltros] = useState<CursoCalificacionesFiltros>({
    orden: "nombre",
  });
  const query = useQuery({
    queryKey: ["curso", cursoId, "calificaciones", filtros],
    queryFn: () => getCursoCalificaciones(cursoId, filtros),
    enabled: Number.isSafeInteger(cursoId) && cursoId > 0,
  });
  const data = query.data?.data;
  const totalPaginas = Math.max(
    1,
    Math.ceil((data?.alumnos.length ?? 0) / ALUMNOS_POR_PAGINA),
  );
  const paginaActual = Math.min(
    paginacion.cursoId === cursoId ? paginacion.pagina : 1,
    totalPaginas,
  );
  const alumnosPagina = (data?.alumnos ?? []).slice(
    (paginaActual - 1) * ALUMNOS_POR_PAGINA,
    paginaActual * ALUMNOS_POR_PAGINA,
  );

  const aplicarFiltros = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPaginacion({ cursoId, pagina: 1 });
    setFiltros({
      buscar: buscar.trim() || undefined,
      orden,
    });
  };

  return (
    <section className="docente-calificaciones" aria-labelledby="docente-calificaciones-title">
      <header className="docente-calificaciones-heading">
        <div>
          <span className="course-eyebrow">EVALUACIÓN</span>
          <h2 id="docente-calificaciones-title">Calificaciones del grupo</h2>
          <p>Consulta las calificaciones publicadas y los borradores del grupo.</p>
        </div>
      </header>

      <form className="docente-calificaciones-filters" onSubmit={aplicarFiltros}>
        <label>
          Buscar alumno
          <input
            type="search"
            maxLength={100}
            value={buscar}
            onChange={(event) => setBuscar(event.target.value)}
            placeholder="Nombre o número de cuenta"
          />
        </label>
        <label>
          Ordenar por
          <select
            value={orden}
            onChange={(event) =>
              setOrden(event.target.value as CursoCalificacionesOrden)
            }
          >
            <option value="nombre">Nombre</option>
            <option value="calificacion">Calificación (menor a mayor)</option>
          </select>
        </label>
        <Button type="submit">
          <Search aria-hidden="true" /> Aplicar
        </Button>
      </form>

      {query.isPending ? (
        <CursoStatusMessage tone="loading">
          Cargando calificaciones del grupo…
        </CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="error">
          {query.error instanceof Error
            ? query.error.message
            : "No se pudieron cargar las calificaciones del grupo."}
        </CursoStatusMessage>
      ) : data ? (
        <>
          <section aria-labelledby="docente-calificaciones-rubros-title">
            <h3 id="docente-calificaciones-rubros-title">Rubros</h3>
            <div className="docente-calificaciones-table-wrap">
              <table className="docente-calificaciones-table">
                <thead>
                  <tr>
                    <th scope="col">Rubro</th>
                    <th scope="col">Porcentaje</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rubros.map((rubro) => (
                    <tr key={rubro.id}>
                      <td>{rubro.nombre}</td>
                      <td>{rubro.porcentaje}%</td>
                    </tr>
                  ))}
                  {data.rubros.length === 0 && (
                    <tr>
                      <td colSpan={2} className="docente-calificaciones-empty">
                        El curso aún no tiene rubros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="docente-calificaciones-actividades-title">
            <h3 id="docente-calificaciones-actividades-title">Actividades publicadas</h3>
            <div className="docente-calificaciones-table-wrap">
              <table className="docente-calificaciones-table">
                <thead>
                  <tr>
                    <th scope="col">Actividad</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Rubro</th>
                    <th scope="col">Puntaje máximo</th>
                  </tr>
                </thead>
                <tbody>
                  {data.actividades.map((actividad) => (
                    <tr key={actividad.id}>
                      <td>{actividad.titulo}</td>
                      <td>{actividad.tipo}</td>
                      <td>
                        {data.rubros.find((rubro) => rubro.id === actividad.rubro_id)?.nombre
                          ?? "—"}
                      </td>
                      <td>{actividad.puntaje_maximo}</td>
                    </tr>
                  ))}
                  {data.actividades.length === 0 && (
                    <tr>
                      <td colSpan={4} className="docente-calificaciones-empty">
                        El curso aún no tiene actividades publicadas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="docente-calificaciones-alumnos-title">
            <h3 id="docente-calificaciones-alumnos-title">Calificaciones por alumno</h3>
            <div className="docente-calificaciones-table-wrap">
              <table className="docente-calificaciones-table docente-calificaciones-matrix">
                <thead>
                  <tr>
                    <th scope="col">Número de cuenta</th>
                    <th scope="col">Alumno</th>
                    <th scope="col">Curso</th>
                    {data.rubros.map((rubro) => (
                      <th scope="col" key={`rubro-${rubro.id}`}>
                        {rubro.nombre} ({rubro.porcentaje}%)
                      </th>
                    ))}
                    {data.actividades.map((actividad) => (
                      <th scope="col" key={`actividad-${actividad.id}`}>
                        {actividad.titulo}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {alumnosPagina.map((alumno) => (
                    <tr key={alumno.alumno_id}>
                      <td>{alumno.numero_cuenta}</td>
                      <td>{alumno.nombre}</td>
                      <td>
                        {alumno.calificacion === null
                          ? "Sin calificaciones"
                          : (
                            <>
                              {alumno.calificacion}
                              <small>{alumno.tipo}</small>
                            </>
                          )}
                      </td>
                      {data.rubros.map((rubro) => {
                        const calificacion = alumno.rubros.find(
                          (item) => item.id === rubro.id,
                        )?.calificacion;
                        return (
                          <td key={`rubro-${rubro.id}`}>
                            {calificacion === null || calificacion === undefined
                              ? "—"
                              : calificacion}
                          </td>
                        );
                      })}
                      {data.actividades.map((actividad) => {
                        const calificacion = alumno.actividades.find(
                          (item) => item.actividad_id === actividad.id,
                        );
                        return (
                          <td key={`actividad-${actividad.id}`}>
                            {calificacion?.estado === "sin_calificar" || !calificacion ? (
                              "Sin calificar"
                            ) : (
                              <span className={`docente-calificacion-actividad ${calificacion.estado}`}>
                                {calificacion.puntaje ?? "—"}
                                <small>
                                  {calificacion.estado === "borrador" ? "Borrador" : "Publicada"}
                                </small>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {data.alumnos.length === 0 && (
                    <tr>
                      <td
                        colSpan={3 + data.rubros.length + data.actividades.length}
                        className="docente-calificaciones-empty"
                      >
                        No hay alumnos activos que coincidan con la búsqueda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {data.alumnos.length > ALUMNOS_POR_PAGINA && (
              <nav
                className="mt-4 flex items-center justify-between gap-4"
                aria-label="Paginación de calificaciones por alumno"
              >
                <span className="text-sm text-muted-foreground" aria-live="polite">
                  Mostrando {(paginaActual - 1) * ALUMNOS_POR_PAGINA + 1}–
                  {Math.min(paginaActual * ALUMNOS_POR_PAGINA, data.alumnos.length)} de{" "}
                  {data.alumnos.length} alumnos
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={paginaActual <= 1}
                    onClick={() => setPaginacion({ cursoId, pagina: paginaActual - 1 })}
                  >
                    Anterior
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={paginaActual >= totalPaginas}
                    onClick={() => setPaginacion({ cursoId, pagina: paginaActual + 1 })}
                  >
                    Siguiente
                  </Button>
                </div>
              </nav>
            )}
          </section>
        </>
      ) : null}
    </section>
  );
}
