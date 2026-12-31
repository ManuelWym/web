import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Download,
  FileText,
  Pencil,
  Scale,
  UsersRound,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { DocenteTareaDialog } from "@/features/docente/components/DocenteTareaDialog";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoTareaDetalle } from "@/features/shared/hooks/useCursoTareas";
import { useCurso } from "@/features/shared/hooks/useCurso";
import { getEditorText } from "@/features/shared/utils/CursoTextUtils";
import "./DocenteTareaDetailPage.css";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeStyle: "short",
});

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No disponible" : dateFormatter.format(date);
}

export function DocenteTareaDetailPage() {
  const { tareaId: tareaIdParam } = useParams();
  const parsedId = Number(tareaIdParam);
  const tareaId = Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : null;
  const tareaQuery = useCursoTareaDetalle(tareaId, "docente");
  const tarea = tareaQuery.data ?? null;
  const cursoQuery = useCurso(tarea ? String(tarea.curso_id) : undefined);
  const curso = cursoQuery.query.data ?? null;
  const [editOpen, setEditOpen] = useState(false);

  return (
    <CursoPageLayout variant="detail">
      {tarea ? (
        <Link
          to={`/docente/cursos/${tarea.curso_id}?tab=contenido`}
          className="course-back"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Volver al contenido del curso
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
          Cargando detalle de la tarea…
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
            eyebrow="TAREA"
            title={tarea.titulo}
            description={curso
              ? `${curso.nombre} · Grupo ${curso.grupo.nombre}`
              : "Detalle de la tarea"}
          />

          <div className="docente-tarea-detail-grid">
            <div className="docente-tarea-detail-main">
              <section className="docente-tarea-detail-section">
                <h2>Instrucciones</h2>
                {tarea.instrucciones ? (
                  <p>{getEditorText(tarea.instrucciones)}</p>
                ) : (
                  <p className="docente-tarea-detail-empty">
                    Esta tarea no tiene instrucciones.
                  </p>
                )}
              </section>

              <section className="docente-tarea-detail-section">
                <h2><FileText aria-hidden="true" /> Material didáctico</h2>
                {tarea.archivos_apoyo?.length ? (
                  <ul className="docente-tarea-material-list">
                    {tarea.archivos_apoyo.map((archivo) => (
                      <li key={archivo.id}>
                        {archivo.url ? (
                          <a href={archivo.url} target="_blank" rel="noreferrer">
                            <Download aria-hidden="true" />
                            {archivo.nombre_original}
                          </a>
                        ) : (
                          <>
                            <FileText aria-hidden="true" />
                            {archivo.nombre_original}
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="docente-tarea-detail-empty">
                    No hay material didáctico adjunto.
                  </p>
                )}
              </section>
            </div>

            <div className="docente-tarea-detail-side-column">
              <div className="docente-tarea-detail-actions">
                <Link
                  className={buttonVariants({ className: "docente-tarea-submissions-link" })}
                  to={`/docente/tareas/${tarea.id}/entregas`}
                >
                  <UsersRound aria-hidden="true" /> Mostrar entregas
                </Link>
                <Button type="button" onClick={() => setEditOpen(true)}>
                  <Pencil aria-hidden="true" /> Editar tarea
                </Button>
              </div>
              <aside className="docente-tarea-detail-side" aria-label="Información de la tarea">
                <dl>
                  <div>
                    <dt><Scale aria-hidden="true" /> Rubro</dt>
                    <dd>{tarea.rubro?.nombre ?? `Rubro ${tarea.rubro_id}`}</dd>
                  </div>
                  <div>
                    <dt><CalendarDays aria-hidden="true" /> Fecha límite</dt>
                    <dd>{formatDate(tarea.fecha_limite)}</dd>
                  </div>
                  <div>
                    <dt><Clock3 aria-hidden="true" /> Entregas tardías</dt>
                    <dd>{tarea.acepta_tardias ? "Se aceptan" : "No se aceptan"}</dd>
                  </div>
                </dl>
                <p>Puntaje máximo: <strong>{tarea.puntaje_maximo}</strong></p>
                <span className={`docente-tarea-status ${tarea.estado}`}>
                  {tarea.estado === "publicada"
                    ? "Publicada"
                    : tarea.estado === "programada"
                      ? "Programada"
                      : "Borrador"}
                </span>
              </aside>
            </div>
          </div>

          {editOpen && (
            <DocenteTareaDialog
              cursoId={tarea.curso_id}
              tarea={tarea}
              onClose={() => setEditOpen(false)}
            />
          )}
        </>
      ) : null}
    </CursoPageLayout>
  );
}
