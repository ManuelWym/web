import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { CursoSeccion } from "@/features/shared/types/Curso";
import "./CursoMaterialesBlock.css";

interface CursoMaterialesBlockProps {
  seccion: CursoSeccion;
  count: number;
  /** Acciones del encabezado de materiales (solo docente). */
  actions?: ReactNode;
  /** Elementos `CursoMaterialItem`; si no hay materiales se muestra el aviso vacío. */
  children: ReactNode;
}

export function CursoMaterialesBlock({ seccion, count, actions, children }: CursoMaterialesBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="course-materials">
      <div className="course-materials-heading">
        <h3>
          <button
            type="button"
            className="course-materials-toggle"
            aria-expanded={!isCollapsed}
            aria-controls={`course-material-content-${seccion.id}`}
            aria-label={`${isCollapsed ? "Desplegar" : "Plegar"} materiales de ${seccion.titulo}`}
            onClick={() => setIsCollapsed((collapsed) => !collapsed)}
          >
            <ChevronDown className="course-materials-chevron" aria-hidden="true" />
            <span>Materiales de la sección</span>
            <span className="course-material-count">{count}</span>
          </button>
        </h3>
        {actions && <div className="course-material-create-actions">{actions}</div>}
      </div>

      <div
        id={`course-material-content-${seccion.id}`}
        className={isCollapsed ? "course-material-content is-collapsed" : "course-material-content"}
      >
        {count === 0 ? (
          <p className="course-materials-empty">Esta sección aún no tiene materiales.</p>
        ) : (
          <ol className="course-material-list" aria-label={`Materiales de ${seccion.titulo}`}>
            {children}
          </ol>
        )}
      </div>
    </div>
  );
}
