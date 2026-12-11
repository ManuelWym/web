import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listMisCursos } from "@/features/shared/services/CursoService";
import { normalizarTexto } from "@/features/shared/utils/CursoTextUtils";

export function useMisCursos(grupoId = "") {
  const [buscar, setBuscar] = useState("");
  const query = useQuery({
    queryKey: ["mis-cursos"],
    queryFn: listMisCursos,
  });
  const todosLosGrupos = query.data ?? [];
  const gruposDelFiltro = grupoId
    ? todosLosGrupos.filter(({ grupo }) => String(grupo.id) === grupoId)
    : todosLosGrupos;
  const textoBuscado = normalizarTexto(buscar.trim());
  const gruposVisibles = gruposDelFiltro
    .map(({ grupo, cursos }) => ({
      grupo,
      cursos: cursos.filter((curso) => normalizarTexto(curso.nombre).includes(textoBuscado)),
    }))
    .filter(({ cursos }) => cursos.length > 0);

  return { query, buscar, setBuscar, textoBuscado, todosLosGrupos, gruposVisibles };
}
