import { BookOpen, ClipboardCheck, ClipboardList, Layers, Scale, Users } from "lucide-react";
import { useParams } from "react-router";
import { DocenteCursoContenidoPanel } from "@/features/docente/components/DocenteCursoContenidoPanel";
import { DocenteRubrosPanel } from "@/features/docente/components/DocenteRubrosPanel";
import { DocenteSesionesTable } from "@/features/docente/components/DocenteSesionesTable";
import { DocenteTareasPanel } from "@/features/docente/components/DocenteTareasPanel";
import { loadAccountProfile } from "@/features/auth/services/AccountProfileService";
import { CursoAlumnosPanel } from "@/features/shared/components/CursoAlumnosPanel";
import { CursoDetailLayout, type CursoDetailPanel } from "@/features/shared/components/CursoDetailLayout";
import { CursoInfoPanel } from "@/features/shared/components/CursoInfoPanel";
import { useCurso } from "@/features/shared/hooks/useCurso";
import type { Curso } from "@/features/shared/types/Curso";

function isDocenteDelCurso(curso: Curso): boolean {
  const profile = loadAccountProfile();
  return curso.docente_id !== null && profile?.id === String(curso.docente_id);
}

export function DocenteCursoDetail() {
  const { cursoId } = useParams();
  const { validId, query } = useCurso(cursoId);

  const getPanels = (curso: Curso): CursoDetailPanel[] => [
    { id: "informacion", label: "Información del curso", icon: BookOpen, content: <CursoInfoPanel curso={curso} /> },
    ...(isDocenteDelCurso(curso)
      ? [
          { id: "contenido", label: "Contenido de la materia", icon: Layers, content: <DocenteCursoContenidoPanel cursoId={curso.id} /> },
          { id: "rubros", label: "Rubros de evaluación", icon: Scale, content: <DocenteRubrosPanel cursoId={curso.id} /> },
          { id: "tareas", label: "Tareas", icon: ClipboardList, content: <DocenteTareasPanel cursoId={curso.id} /> },
          { id: "asistencia", label: "Asistencia", icon: ClipboardCheck, content: <DocenteSesionesTable cursoId={curso.id} /> },
        ]
      : []),
    { id: "participantes", label: "Participantes del curso", icon: Users, content: <CursoAlumnosPanel cursoId={curso.id} /> },
  ];

  return (
    <CursoDetailLayout
      backTo="/docente"
      backLabel="Volver a mis cursos"
      validId={validId}
      query={query}
      getPanels={getPanels}
    />
  );
}
