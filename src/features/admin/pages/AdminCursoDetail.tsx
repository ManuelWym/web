import { BookOpen, Layers, Users } from "lucide-react";
import { useParams } from "react-router";
import { AdminCursoContenidoPanel } from "@/features/admin/components/AdminCursoContenidoPanel";
import { CursoAlumnosPanel } from "@/features/shared/components/CursoAlumnosPanel";
import { CursoDetailLayout } from "@/features/shared/components/CursoDetailLayout";
import { CursoInfoPanel } from "@/features/shared/components/CursoInfoPanel";
import { useCurso } from "@/features/shared/hooks/useCurso";

export function AdminCursoDetail() {
  const { cursoId } = useParams();
  const { validId, query } = useCurso(cursoId);

  return (
    <CursoDetailLayout
      backTo="/admin/cursos"
      backLabel="Volver a cursos"
      validId={validId}
      query={query}
      getPanels={(curso) => [
        { id: "informacion", label: "Información del curso", icon: BookOpen, content: <CursoInfoPanel curso={curso} /> },
        { id: "contenido", label: "Contenido de la materia", icon: Layers, content: <AdminCursoContenidoPanel cursoId={curso.id} /> },
        { id: "participantes", label: "Participantes del curso", icon: Users, content: <CursoAlumnosPanel cursoId={curso.id} /> },
      ]}
    />
  );
}
