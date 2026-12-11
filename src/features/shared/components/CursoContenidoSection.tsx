import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { CursoSeccion } from "@/features/shared/types/Curso";
import "./CursoContenidoSection.css";

interface CursoContenidoSectionProps {
  description: string;
  query: UseQueryResult<CursoSeccion[]>;
  isEmpty: boolean;
  emptyMessage: string;
  /** Acciones del encabezado (por ejemplo, crear sección). */
  actions?: ReactNode;
  /** Acciones mostradas cuando no hay contenido. */
  emptyActions?: ReactNode;
  children: ReactNode;
}

export function CursoContenidoSection({
  description,
  query,
  isEmpty,
  emptyMessage,
  actions,
  emptyActions,
  children,
}: CursoContenidoSectionProps) {
  return (
    <section className="course-sections" aria-labelledby="course-sections-title">
      <div className="course-sections-heading">
        <div>
          <span className="course-eyebrow">CONTENIDO DEL CURSO</span>
          <h2 id="course-sections-title">Contenido de la materia</h2>
          <p>{description}</p>
        </div>
        {actions}
      </div>

      {query.isPending ? (
        <CursoStatusMessage tone="loading">Cargando secciones…</CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="alert">
          {query.error instanceof Error ? query.error.message : "No se pudieron cargar las secciones."}
        </CursoStatusMessage>
      ) : isEmpty ? (
        <div className="course-sections-empty">
          <p>{emptyMessage}</p>
          {emptyActions}
        </div>
      ) : (
        children
      )}
    </section>
  );
}
