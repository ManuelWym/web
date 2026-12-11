import { useState } from "react";
import { Users } from "lucide-react";
import { DocenteGrupoFilter } from "@/features/docente/components/DocenteGrupoFilter";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { MisCursosGroupList } from "@/features/shared/components/MisCursosGroupList";
import { MisCursosSearch } from "@/features/shared/components/MisCursosSearch";
import { useMisCursos } from "@/features/shared/hooks/useMisCursos";

export function DocenteDashboard() {
  const [grupoId, setGrupoId] = useState("");
  const { query, buscar, setBuscar, textoBuscado, todosLosGrupos, gruposVisibles } = useMisCursos(grupoId);
  const hasCursos = todosLosGrupos.length > 0;

  return (
    <CursoPageLayout variant="list">
      <CursoPageHeader
        eyebrow="DOCENTE"
        title="Mis cursos asignados"
        description="Consulta la información de tus materias y a los alumnos activos de cada grupo."
      />

      {hasCursos && <MisCursosSearch value={buscar} onChange={setBuscar} />}
      {hasCursos && <DocenteGrupoFilter grupos={todosLosGrupos} value={grupoId} onChange={setGrupoId} />}

      <MisCursosGroupList
        query={query}
        hasCursos={hasCursos}
        gruposVisibles={gruposVisibles}
        noResultsMessage={textoBuscado ? "Prueba con otro nombre de curso." : "No hay cursos en el grupo seleccionado."}
        getCursoPath={(curso) => `/docente/cursos/${curso.id}`}
        cardExtra={<small><Users size={13} aria-hidden="true" /> Ver alumnos activos</small>}
      />
    </CursoPageLayout>
  );
}
