import { useQuery } from "@tanstack/react-query";
import { getCursoRubros } from "@/features/shared/services/RubroService";

export function cursoRubrosQueryKey(cursoId: number) {
  return ["curso-rubros", cursoId] as const;
}

export function useCursoRubros(cursoId: number) {
  return useQuery({
    queryKey: cursoRubrosQueryKey(cursoId),
    queryFn: () => getCursoRubros(cursoId),
  });
}
