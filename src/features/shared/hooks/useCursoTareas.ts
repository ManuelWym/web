import { useQuery } from "@tanstack/react-query";
import {
  getCursoTarea,
  listCursoTareas,
} from "@/features/shared/services/TareaService";
import type { TareaFiltro } from "@/features/shared/types/Tarea";

export type CursoTareasRol = "alumno" | "docente";

export function cursoTareasQueryKey(
  cursoId: number,
  filtro: TareaFiltro,
  rol: CursoTareasRol,
) {
  return ["curso-tareas", rol, cursoId, filtro] as const;
}

export function useCursoTareas(
  cursoId: number,
  filtro: TareaFiltro,
  rol: CursoTareasRol,
  enabled = true,
) {
  return useQuery({
    queryKey: cursoTareasQueryKey(cursoId, filtro, rol),
    queryFn: () => listCursoTareas(cursoId, filtro),
    enabled,
  });
}

export function useCursoTareaDetalle(
  tareaId: number | null,
  rol: CursoTareasRol,
) {
  return useQuery({
    queryKey: ["curso-tarea-detalle", rol, tareaId],
    queryFn: () => getCursoTarea(tareaId as number),
    enabled: tareaId !== null,
  });
}
