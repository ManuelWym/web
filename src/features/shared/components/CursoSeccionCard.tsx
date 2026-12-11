import type { ComponentProps, ReactNode } from "react";
import { GripVertical } from "lucide-react";
import type { CursoSeccion } from "@/features/shared/types/Curso";
import "./CursoSeccionCard.css";

interface CursoSeccionListProps {
  children: ReactNode;
}

export function CursoSeccionList({ children }: CursoSeccionListProps) {
  return <ol className="course-sections-list" aria-label="Lista de secciones">{children}</ol>;
}

interface CursoSeccionCardProps extends Omit<ComponentProps<"li">, "className" | "children"> {
  seccion: CursoSeccion;
  /** Muestra el control para arrastrar y reserva el espacio de las acciones. */
  manageable?: boolean;
  isDragging?: boolean;
  actions?: ReactNode;
  /** Materiales de la sección. */
  children: ReactNode;
}

export function CursoSeccionCard({
  seccion,
  manageable = false,
  isDragging = false,
  actions,
  children,
  ...itemProps
}: CursoSeccionCardProps) {
  return (
    <li
      {...itemProps}
      className={`${isDragging ? "is-dragging" : ""}${manageable ? " is-manageable" : ""}`}
    >
      {manageable && <GripVertical className="course-section-grip" aria-label="Arrastrar sección" />}
      <div className="course-section-number">{seccion.orden}</div>
      <div className="course-section-content">
        <strong>{seccion.titulo}</strong>
        {seccion.descripcion && <p>{seccion.descripcion}</p>}
      </div>
      {actions && <div className="course-section-actions">{actions}</div>}
      <div className="course-section-materials">{children}</div>
    </li>
  );
}
