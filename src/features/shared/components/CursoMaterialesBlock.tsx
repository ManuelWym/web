import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { CursoSeccion } from "@/features/shared/types/Curso";
import "./CursoMaterialesBlock.css";

interface CursoMaterialesBlockProps {
  seccion: CursoSeccion;
  count: number;
  extraCount?: number;
  extraChildren?: ReactNode;
  /** Acciones del encabezado de materiales (solo docente). */
  actions?: ReactNode;
  /** Elementos `CursoMaterialItem`; si no hay materiales se muestra el aviso vacío. */
  children: ReactNode;
}

export function CursoMaterialesBlock({
  seccion,
  count,
  extraCount = 0,
  extraChildren,
  actions,
  children,
}: CursoMaterialesBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const totalCount = count + extraCount;

  return (
    <div className="course-materials">
      <div className="course-materials-heading">
        <h3>
          <button
            type="button"
            className="course-materials-toggle"
            aria-expanded={!isCollapsed}
            aria-controls={`course-material-content-${seccion.id}`}
            aria-label={`${isCollapsed ? "Desplegar" : "Plegar"} contenido de ${seccion.titulo}`}
            onClick={() => setIsCollapsed((collapsed) => !collapsed)}
          >
            <ChevronDown className="course-materials-chevron" aria-hidden="true" />
            <span>Contenido de la sección</span>
            <span className="course-material-count">{totalCount}</span>
          </button>
        </h3>
        {actions && <div className="course-material-create-actions">{actions}</div>}
      </div>

      <div
        id={`course-material-content-${seccion.id}`}
        className={isCollapsed ? "course-material-content is-collapsed" : "course-material-content"}
      >
        {totalCount === 0 ? (
          <p className="course-materials-empty">Esta sección aún no tiene contenido.</p>
        ) : (
          <ol className="course-material-list" aria-label={`Contenido de ${seccion.titulo}`}>
            {children}
            {extraChildren}
          </ol>
        )}
      </div>
    </div>
  );
}
