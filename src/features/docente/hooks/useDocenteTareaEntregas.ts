import { useQuery } from "@tanstack/react-query";
import {
  listDocenteTareaEntregas,
} from "@/features/docente/services/DocenteTareaService";
import type { DocenteTareaEntregasFiltros } from "@/features/docente/types/DocenteTareaEntregas";

export function useDocenteTareaEntregas(
  tareaId: number,
  filtros: DocenteTareaEntregasFiltros,
  enabled = true,
) {
  return useQuery({
    queryKey: ["docente-tarea-entregas", tareaId, filtros],
    queryFn: () => listDocenteTareaEntregas(tareaId, filtros),
    enabled,
  });
}
