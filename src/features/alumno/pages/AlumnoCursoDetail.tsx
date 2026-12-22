import { BookOpen, ClipboardCheck, ClipboardList, Layers, Scale } from "lucide-react";
import { useParams } from "react-router";
import { AlumnoAsistenciaHistorial } from "@/features/alumno/components/AlumnoAsistenciaHistorial";
import { AlumnoCursoContenidoPanel } from "@/features/alumno/components/AlumnoCursoContenidoPanel";
import { AlumnoRubrosPanel } from "@/features/alumno/components/AlumnoRubrosPanel";
import { AlumnoTareasPanel } from "@/features/alumno/components/AlumnoTareasPanel";
import { CursoDetailLayout } from "@/features/shared/components/CursoDetailLayout";
import { CursoInfoPanel } from "@/features/shared/components/CursoInfoPanel";
import { useCurso } from "@/features/shared/hooks/useCurso";

export function AlumnoCursoDetail() {
  const { cursoId } = useParams();
  const { validId, query } = useCurso(cursoId);

  return (
    <CursoDetailLayout
      backTo="/alumno"
      backLabel="Volver a mis cursos"
      validId={validId}
      query={query}
      getPanels={(curso) => [
        { id: "informacion", label: "Información del curso", icon: BookOpen, content: <CursoInfoPanel curso={curso} /> },
        { id: "contenido", label: "Contenido de la materia", icon: Layers, content: <AlumnoCursoContenidoPanel cursoId={curso.id} /> },
        { id: "rubros", label: "Rubros de evaluación", icon: Scale, content: <AlumnoRubrosPanel cursoId={curso.id} /> },
        { id: "tareas", label: "Tareas", icon: ClipboardList, content: <AlumnoTareasPanel cursoId={curso.id} /> },
        { id: "asistencia", label: "Asistencia", icon: ClipboardCheck, content: <AlumnoAsistenciaHistorial cursoId={curso.id} /> },
      ]}
    />
  );
}
