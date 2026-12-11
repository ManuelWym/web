import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArrowRight, BookOpen, GraduationCap, Search } from "lucide-react";
import { Link } from "react-router";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { Curso, MisCursosGrupo } from "@/features/shared/types/Curso";
import "./MisCursosGroupList.css";

interface MisCursosGroupListProps {
  query: UseQueryResult<MisCursosGrupo[]>;
  hasCursos: boolean;
  gruposVisibles: MisCursosGrupo[];
  /** Mensaje cuando los filtros no devuelven cursos. */
  noResultsMessage: string;
  getCursoPath: (curso: Curso) => string;
  /** Detalle adicional de la tarjeta según el rol. */
  cardExtra?: ReactNode;
}

export function MisCursosGroupList({
  query,
  hasCursos,
  gruposVisibles,
  noResultsMessage,
  getCursoPath,
  cardExtra,
}: MisCursosGroupListProps) {
  if (query.isPending) {
    return <CursoStatusMessage tone="loading">Cargando tus cursos…</CursoStatusMessage>;
  }
  if (query.error) {
    return (
      <CursoStatusMessage tone="error">
        {query.error instanceof Error ? query.error.message : "No se pudieron cargar tus cursos."}
      </CursoStatusMessage>
    );
  }
  if (!hasCursos) {
    return (
      <section className="course-no-results">
        <BookOpen aria-hidden="true" />
        <h2>Aún no tienes cursos disponibles</h2>
        <p>Cuando se te asigne un curso, aparecerá aquí.</p>
      </section>
    );
  }
  if (gruposVisibles.length === 0) {
    return (
      <section className="course-no-results">
        <Search aria-hidden="true" />
        <h2>No se encontraron cursos</h2>
        <p>{noResultsMessage}</p>
      </section>
    );
  }

  return (
    <div className="course-groups">
      {gruposVisibles.map(({ grupo, cursos }) => (
        <section key={grupo.id} className="course-group" aria-labelledby={`course-group-${grupo.id}`}>
          <header>
            <div>
              <span className="course-eyebrow">GRUPO</span>
              <h2 id={`course-group-${grupo.id}`}>Grupo {grupo.nombre} · {grupo.semestre.nombre}</h2>
            </div>
            <GraduationCap aria-hidden="true" />
          </header>
          <div className="course-grid">
            {cursos.map((curso) => (
              <Link key={curso.id} to={getCursoPath(curso)} className="course-card">
                <span className="course-card-icon"><BookOpen aria-hidden="true" /></span>
                <span className="course-card-body">
                  <strong>{curso.nombre}</strong>
                  <small>{curso.clave}</small>
                  {cardExtra}
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
