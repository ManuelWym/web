import { AlertTriangle, ArrowLeft, CalendarDays, ChevronRight, PartyPopper } from "lucide-react";
import { Link } from "react-router";
import {
  agruparPorVencimiento,
  useAlumnoPendientes,
} from "@/features/alumno/hooks/useAlumnoPendientes";
import type { AlumnoPendiente } from "@/features/alumno/types/AlumnoPendiente";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import "./AlumnoPendientesPage.css";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
});

function formatFechaLimite(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Fecha no disponible" : dateFormatter.format(date);
}

interface PendienteItemProps {
  tarea: AlumnoPendiente;
  vencida?: boolean;
}

function PendienteItem({ tarea, vencida = false }: PendienteItemProps) {
  return (
    <li>
      <Link
        to={`/alumno/tareas/${tarea.id}`}
        className={`alumno-pendiente${vencida ? " is-vencida" : ""}`}
      >
        <div className="alumno-pendiente-info">
          <span className="alumno-pendiente-curso">{tarea.curso.materia}</span>
          <strong className="alumno-pendiente-titulo">{tarea.titulo}</strong>
          <span className="alumno-pendiente-fecha">
            <CalendarDays aria-hidden="true" />
            {vencida ? "Venció el " : "Vence el "}
            <time dateTime={tarea.fecha_limite}>{formatFechaLimite(tarea.fecha_limite)}</time>
          </span>
        </div>
        <span className="alumno-pendiente-puntaje">{tarea.puntaje_maximo} pts</span>
        <ChevronRight className="alumno-pendiente-chevron" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function AlumnoPendientesPage() {
  const pendientesQuery = useAlumnoPendientes();
  const pendientes = pendientesQuery.data;
  const grupos = pendientes ? agruparPorVencimiento(pendientes.proximas) : [];
  const sinPendientes =
    pendientes !== undefined &&
    pendientes.proximas.length === 0 &&
    pendientes.vencidas.length === 0;

  return (
    <CursoPageLayout variant="detail">
      <Link to="/alumno" className="course-back">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a mis cursos
      </Link>

      <CursoPageHeader
        eyebrow="MIS PENDIENTES"
        title="Tareas por entregar"
        description="Las tareas publicadas de todos tus cursos que aún no has entregado, de la más próxima a vencer a la más lejana."
      />

      {pendientesQuery.isPending ? (
        <CursoStatusMessage tone="loading">Cargando tus pendientes…</CursoStatusMessage>
      ) : pendientesQuery.error ? (
        <CursoStatusMessage tone="error">
          {pendientesQuery.error instanceof Error
            ? pendientesQuery.error.message
            : "No se pudieron cargar tus pendientes."}
        </CursoStatusMessage>
      ) : sinPendientes ? (
        <div className="alumno-pendientes-vacio">
          <PartyPopper aria-hidden="true" />
          <p>No tienes tareas pendientes. ¡Vas al día!</p>
        </div>
      ) : (
        <div className="alumno-pendientes">
          {grupos.map((grupo) => (
            <section
              key={grupo.id}
              className="alumno-pendientes-grupo"
              aria-labelledby={`pendientes-${grupo.id}`}
            >
              <h2 id={`pendientes-${grupo.id}`}>
                {grupo.titulo}
                <span className="alumno-pendientes-count">{grupo.tareas.length}</span>
              </h2>
              <ul>
                {grupo.tareas.map((tarea) => (
                  <PendienteItem key={tarea.id} tarea={tarea} />
                ))}
              </ul>
            </section>
          ))}

          {pendientes && pendientes.vencidas.length > 0 && (
            <section
              className="alumno-pendientes-grupo is-vencidas"
              aria-labelledby="pendientes-vencidas"
            >
              <h2 id="pendientes-vencidas">
                <AlertTriangle aria-hidden="true" />
                Vencidas, aún aceptan entrega tardía
                <span className="alumno-pendientes-count">{pendientes.vencidas.length}</span>
              </h2>
              <p className="alumno-pendientes-nota">
                Tu entrega quedará marcada como tardía.
              </p>
              <ul>
                {pendientes.vencidas.map((tarea) => (
                  <PendienteItem key={tarea.id} tarea={tarea} vencida />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </CursoPageLayout>
  );
}
