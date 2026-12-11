import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { listCursoAlumnos } from "@/features/shared/services/CursoService";

export function useCursoAlumnos(cursoId: number) {
  const [buscar, setBuscar] = useState("");
  const [buscarDebounced, setBuscarDebounced] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setBuscarDebounced(buscar.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeoutId);
  }, [buscar]);

  const query = useQuery({
    queryKey: ["curso", cursoId, "alumnos", buscarDebounced, page],
    queryFn: () => listCursoAlumnos(cursoId, { buscar: buscarDebounced || undefined, page }),
    placeholderData: keepPreviousData,
  });

  return { query, buscar, setBuscar, setPage };
}
