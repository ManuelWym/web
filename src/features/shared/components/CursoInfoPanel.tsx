import { BookOpen, GraduationCap, Hash, Layers, UserRound } from "lucide-react";
import type { Curso } from "@/features/shared/types/Curso";
import "./CursoInfoPanel.css";

interface CursoInfoPanelProps {
  curso: Curso;
}

export function CursoInfoPanel({ curso }: CursoInfoPanelProps) {
  return (
    <section className="course-info-section" aria-labelledby="course-info-title">
      <header className="course-detail-section-heading">
        <BookOpen aria-hidden="true" />
        <h2 id="course-info-title">Información del curso</h2>
      </header>
      <div className="course-info-card">
        <div className="course-info-item">
          <BookOpen aria-hidden="true" />
          <div><span>Materia</span><strong>{curso.nombre}</strong></div>
        </div>
        <div className="course-info-item">
          <Hash aria-hidden="true" />
          <div><span>Clave</span><strong>{curso.clave}</strong></div>
        </div>
        <div className="course-info-item">
          <GraduationCap aria-hidden="true" />
          <div><span>Grupo</span><strong>{curso.grupo.nombre}</strong></div>
        </div>
        <div className="course-info-item">
          <Layers aria-hidden="true" />
          <div>
            <span>Semestre</span>
            <strong>{curso.grupo.semestre.nombre || `Semestre ${curso.grupo.semestre.numero}`}</strong>
          </div>
        </div>
        <div className="course-info-item course-info-teacher">
          <UserRound aria-hidden="true" />
          <div>
            <span>Docente</span>
            <strong>{curso.docente?.nombre ?? "Sin docente asignado"}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
