import { useState, type SubmitEvent } from "react";
import { Check, RotateCcw, Search, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  useDocenteTareaCalificacionEstado,
  usePublicarDocenteTareaCalificaciones,
} from "@/features/docente/hooks/useDocenteTareaCalificacion";
import { useDocenteTareaEntregas } from "@/features/docente/hooks/useDocenteTareaEntregas";
import type {
  DocenteTareaEntregaEstado,
  DocenteTareaEntregasFiltros,
} from "@/features/docente/types/DocenteTareaEntregas";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import "./DocenteTareaEntregasPanel.css";

interface DocenteTareaEntregasPanelProps {
  tareaId: number;
  puntajeMaximo: number;
}

const ESTADOS: { value: DocenteTareaEntregaEstado | ""; label: string }[] = [
  { value: "", label: "Todos los estados" },
  { value: "sin_entrega", label: "Sin entrega" },
  { value: "entregada", label: "Entregada" },
  { value: "tardia", label: "Tardía" },
  { value: "calificada", label: "Calificada" },
];

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

const numberFormatter = new Intl.NumberFormat("es-MX");

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function getEstadoLabel(estado: DocenteTareaEntregaEstado): string {
  switch (estado) {
    case "sin_entrega":
      return "Sin entrega";
    case "entregada":
      return "Entregada";
    case "tardia":
      return "Tardía";
    case "calificada":
      return "Calificada";
  }
}

export function DocenteTareaEntregasPanel({
  tareaId,
  puntajeMaximo,
}: DocenteTareaEntregasPanelProps) {
  const [buscar, setBuscar] = useState("");
  const [estado, setEstado] = useState<DocenteTareaEntregaEstado | "">("");
  const [filtros, setFiltros] = useState<DocenteTareaEntregasFiltros>({});
  const query = useDocenteTareaEntregas(tareaId, filtros);
  const publicarMutation = usePublicarDocenteTareaCalificaciones(tareaId);
  const estadoMutation = useDocenteTareaCalificacionEstado(tareaId);
  const data = query.data?.data;

  const aplicarFiltros = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFiltros({
      buscar: buscar.trim() || undefined,
      estado: estado || undefined,
    });
  };

  const limpiarFiltros = () => {
    setBuscar("");
    setEstado("");
    setFiltros({});
  };

  return (
    <section className="docente-tarea-entregas" aria-labelledby="docente-tarea-entregas-title">
      <div className="docente-tarea-entregas-heading">
        <div>
          <span className="course-eyebrow">SEGUIMIENTO</span>
          <h2 id="docente-tarea-entregas-title">
            <UsersRound aria-hidden="true" /> Entregas de alumnos
          </h2>
        </div>
        <Button
          type="button"
          className="docente-publicar-calificaciones-button"
          disabled={publicarMutation.isPending}
          onClick={() => publicarMutation.mutate()}
        >
          {publicarMutation.isPending
            ? "Publicando..."
            : "Publicar calificaciones"}
        </Button>
      </div>

      <div className="docente-tarea-entregas-content">
        <form className="docente-tarea-entregas-filters" onSubmit={aplicarFiltros}>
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
            Estado
            <select
              value={estado}
              onChange={(event) =>
                setEstado(event.target.value as DocenteTareaEntregaEstado | "")
              }
            >
              {ESTADOS.map((opcion) => (
                <option key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </option>
              ))}
            </select>
          </label>
          <div className="docente-tarea-entregas-filter-actions">
            <Button type="submit">
              <Search aria-hidden="true" /> Buscar
            </Button>
            <Button type="button" variant="outline" onClick={limpiarFiltros}>
              <RotateCcw aria-hidden="true" /> Limpiar
            </Button>
          </div>
        </form>

        {query.isPending ? (
          <CursoStatusMessage tone="loading">
            Cargando entregas del grupo…
          </CursoStatusMessage>
        ) : query.error ? (
          <CursoStatusMessage tone="error">
            {query.error instanceof Error
              ? query.error.message
              : "No se pudieron cargar las entregas."}
          </CursoStatusMessage>
        ) : data ? (
          <>
            <div className="docente-tarea-entregas-summary" aria-label="Resumen del grupo completo">
              <div>
                <span>Total de alumnos</span>
                <strong>{numberFormatter.format(data.resumen.total_alumnos)}</strong>
              </div>
              <div>
                <span>Entregaron</span>
                <strong>{numberFormatter.format(data.resumen.entregaron)}</strong>
              </div>
              <div>
                <span>Faltan</span>
                <strong>{numberFormatter.format(data.resumen.faltan)}</strong>
              </div>
              <div>
                <span>Por calificar</span>
                <strong>{numberFormatter.format(data.resumen.por_calificar)}</strong>
              </div>
            </div>
            <p className="docente-tarea-entregas-summary-note">
              El resumen corresponde al grupo completo, aunque se apliquen filtros.
            </p>

            <div className="docente-tarea-entregas-table-wrap">
              <table className="docente-tarea-entregas-table">
                <thead>
                  <tr>
                    <th scope="col">Número de cuenta</th>
                    <th scope="col">Alumno</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Fecha de entrega</th>
                    <th scope="col">Calificación</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {data.alumnos.map((alumno) => (
                    <tr key={alumno.alumno_id}>
                      <td>{alumno.numero_cuenta}</td>
                      <td>{alumno.nombre}</td>
                      <td>
                        <span className={`docente-entrega-status ${alumno.estado}`}>
                          {getEstadoLabel(alumno.estado)}
                        </span>
                      </td>
                      <td>{formatDate(alumno.entregada_en)}</td>
                      <td>
                        {alumno.calificacion ? (
                          <div className="docente-entrega-grade">
                            <strong>
                              {alumno.calificacion.puntaje} / {puntajeMaximo}
                            </strong>
                            <span className={`docente-entrega-grade-status ${alumno.calificacion.estado}`}>
                              {alumno.calificacion.estado === "borrador"
                                ? "Borrador"
                                : "Publicada"}
                            </span>
                            {alumno.calificacion.comentarios && (
                              <small>{alumno.calificacion.comentarios}</small>
                            )}
                          </div>
                        ) : (
                          "Sin calificación"
                        )}
                      </td>
                      <td>
                        <div className="docente-tarea-row-actions">
                          {alumno.entrega_id ? (
                            <Link
                              className={buttonVariants({
                                variant: "default",
                                size: "sm",
                                className: "docente-entregas-calificar-link",
                              })}
                              to={`/docente/tareas/${tareaId}/entregas/${encodeURIComponent(alumno.entrega_id)}`}
                            >
                              Calificar
                            </Link>
                          ) : (
                            <Button type="button" variant="outline" size="sm" disabled>
                              Calificar
                            </Button>
                          )}
                          {alumno.calificacion && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={estadoMutation.isPending}
                              onClick={() =>
                                estadoMutation.mutate({
                                  alumnoId: alumno.alumno_id,
                                  estado:
                                    alumno.calificacion?.estado === "borrador"
                                      ? "publicada"
                                      : "borrador",
                                })
                              }
                            >
                              {alumno.calificacion.estado === "borrador" ? (
                                <>
                                  <Check aria-hidden="true" /> Publicar calificación
                                </>
                              ) : (
                                <>
                                  <RotateCcw aria-hidden="true" /> Regresar a borrador
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.alumnos.length === 0 && (
                    <tr>
                      <td colSpan={6} className="docente-tarea-entregas-empty">
                        No hay alumnos que coincidan con esos filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
