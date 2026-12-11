import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { MisCursosGroupList } from "@/features/shared/components/MisCursosGroupList";
import { MisCursosSearch } from "@/features/shared/components/MisCursosSearch";
import { useMisCursos } from "@/features/shared/hooks/useMisCursos";

export function DashboardAlumno() {
  const { query, buscar, setBuscar, todosLosGrupos, gruposVisibles } = useMisCursos();

  return (
    <CursoPageLayout variant="list">
      <CursoPageHeader
        eyebrow="ALUMNO"
        title="Mis cursos"
        description="Selecciona una materia para consultar su información y contenido."
      />

      {todosLosGrupos.length > 0 && <MisCursosSearch value={buscar} onChange={setBuscar} />}

      <MisCursosGroupList
        query={query}
        hasCursos={todosLosGrupos.length > 0}
        gruposVisibles={gruposVisibles}
        noResultsMessage="Prueba con otro nombre de curso."
        getCursoPath={(curso) => `/alumno/cursos/${curso.id}`}
      />
    </CursoPageLayout>
  );
}
