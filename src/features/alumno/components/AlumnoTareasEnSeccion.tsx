import { useState } from "react";
import { ClipboardList, Eye } from "lucide-react";
import { Link } from "react-router";
import type { Tarea } from "@/features/shared/types/Tarea";
import "@/features/shared/components/CursoTareasEnSeccion.css";

interface AlumnoTareasEnSeccionProps {
  tareas: Tarea[];
  compact?: boolean;
}

export function AlumnoTareasEnSeccion({
  tareas,
  compact = false,
}: AlumnoTareasEnSeccionProps) {
  const [ahora] = useState(() => Date.now());
  if (tareas.length === 0) return null;

  const taskRows = tareas.map((tarea) => (
    <li key={tarea.id} className="course-section-task-row">
      <span className="course-section-task-icon" aria-hidden="true">
        <ClipboardList />
      </span>
      <div className="course-section-task-details">
        <div>
              <Link to={`/alumno/tareas/${tarea.id}`}>{tarea.titulo}</Link>
              <span className={`course-tareas-status ${tarea.mi_estado ?? "pendiente"}`}>
                {tarea.mi_estado === "entregada"
                  ? "Entregado"
                  : tarea.mi_estado === "tardia"
                    ? "Entregado con retardo"
                    : tarea.mi_estado === "calificada"
                      ? "Calificada"
                      : new Date(tarea.fecha_limite).getTime() < ahora
                        ? "No entregado"
                        : "Pendiente"}
              </span>
        </div>
      </div>
      <Link
        to={`/alumno/tareas/${tarea.id}`}
        aria-label={`Ver detalle de ${tarea.titulo}`}
        title="Ver detalle"
        className="course-section-task-link"
      >
        <Eye aria-hidden="true" />
      </Link>
    </li>
  ));

  if (compact) return <>{taskRows}</>;

  return (
    <section className="course-section-tareas" aria-label="Tareas de la unidad">
      <div className="course-section-tareas-header">
        <strong>Tareas</strong>
      </div>
      <ul className="course-section-tareas-list">{taskRows}</ul>
    </section>
  );
}
