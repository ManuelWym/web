import type { MisCursosGrupo } from "@/features/shared/types/Curso";
import "./DocenteGrupoFilter.css";

interface DocenteGrupoFilterProps {
  grupos: MisCursosGrupo[];
  value: string;
  onChange: (grupoId: string) => void;
}

export function DocenteGrupoFilter({ grupos, value, onChange }: DocenteGrupoFilterProps) {
  return (
    <label className="course-group-filter">
      Filtrar por grupo
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Todos los grupos</option>
        {grupos.map(({ grupo }) => (
          <option key={grupo.id} value={grupo.id}>
            Grupo {grupo.nombre} · {grupo.semestre.nombre}
          </option>
        ))}
      </select>
    </label>
  );
}
