import { useQuery } from "@tanstack/react-query";
import { listCursoSecciones } from "@/features/shared/services/CursoService";

export function cursoSeccionesQueryKey(cursoId: number) {
  return ["curso", cursoId, "secciones"] as const;
}

export function useCursoSecciones(cursoId: number, enabled = true) {
  return useQuery({
    queryKey: cursoSeccionesQueryKey(cursoId),
    queryFn: () => listCursoSecciones(cursoId),
    enabled,
  });
}
