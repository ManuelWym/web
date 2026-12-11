import { useState, type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router";
import { CursoDetailTabs, type CursoDetailTab } from "@/features/shared/components/CursoDetailTabs";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { Curso } from "@/features/shared/types/Curso";
import "./CursoDetailLayout.css";

export interface CursoDetailPanel extends CursoDetailTab {
  content: ReactNode;
}

interface CursoDetailLayoutProps {
  backTo: string;
  backLabel: string;
  validId: boolean;
  query: UseQueryResult<Curso>;
  /** Pestañas que el rol puede ver; la primera es la seleccionada por defecto. */
  getPanels: (curso: Curso) => CursoDetailPanel[];
}

export function CursoDetailLayout({ backTo, backLabel, validId, query, getPanels }: CursoDetailLayoutProps) {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(
    () => new URLSearchParams(location.search).get("tab") ?? "",
  );

  const renderCurso = (curso: Curso) => {
    const panels = getPanels(curso);
    const selected = panels.find((panel) => panel.id === activeTab) ?? panels[0];

    return (
      <>
        <CursoPageHeader
          eyebrow="DETALLE DEL CURSO"
          title={curso.nombre}
          description={`${curso.clave} · Grupo ${curso.grupo.nombre}`}
        />
        <CursoDetailTabs tabs={panels} selectedTab={selected.id} onSelect={setActiveTab} />
        <div
          className="course-detail-panel"
          id={`course-panel-${selected.id}`}
          role="tabpanel"
          aria-labelledby={`course-tab-${selected.id}`}
          tabIndex={0}
        >
          {selected.content}
        </div>
      </>
    );
  };

  return (
    <CursoPageLayout variant="detail">
      <Link to={backTo} className="course-back">
        <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
      </Link>

      {!validId ? (
        <CursoStatusMessage tone="error">El identificador del curso no es válido.</CursoStatusMessage>
      ) : query.isPending ? (
        <CursoStatusMessage tone="loading">Cargando información del curso…</CursoStatusMessage>
      ) : query.error ? (
        <section className="course-access-error" aria-labelledby="course-access-error-title">
          <h1 id="course-access-error-title">No fue posible abrir el curso</h1>
          <p>{query.error instanceof Error ? query.error.message : "No se pudo cargar el curso."}</p>
        </section>
      ) : query.data ? (
        renderCurso(query.data)
      ) : null}
    </CursoPageLayout>
  );
}
