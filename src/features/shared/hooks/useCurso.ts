import { useQuery } from "@tanstack/react-query";
import { getCurso } from "@/features/shared/services/CursoService";

export function useCurso(cursoId: string | undefined) {
  const id = Number(cursoId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const query = useQuery({
    queryKey: ["curso", id],
    queryFn: () => getCurso(id),
    enabled: validId,
  });

  return { id, validId, query };
}
