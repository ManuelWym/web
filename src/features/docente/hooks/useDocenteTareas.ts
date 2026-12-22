import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createCursoTarea,
  deleteCursoTarea,
  listCursoTareas,
  updateCursoTarea,
  updateCursoTareaEstado,
} from "@/features/docente/services/DocenteTareaService";
import type { Tarea, TareaPayload } from "@/features/shared/types/Tarea";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

export function docenteTareasQueryKey(cursoId: number) {
  return ["docente-tareas", cursoId] as const;
}

export function useDocenteTareas(cursoId: number) {
  return useQuery({
    queryKey: docenteTareasQueryKey(cursoId),
    queryFn: () => listCursoTareas(cursoId),
  });
}

function useInvalidateTareas(cursoId: number) {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: docenteTareasQueryKey(cursoId) });
}

type SaveTareaVariables =
  | { tarea: Tarea; payload: TareaPayload }
  | { tarea: null; payload: TareaPayload };

export function useDocenteTareaSave(cursoId: number) {
  const invalidate = useInvalidateTareas(cursoId);
  return useMutation({
    mutationFn: ({ tarea, payload }: SaveTareaVariables) =>
      tarea ? updateCursoTarea(tarea.id, payload) : createCursoTarea(cursoId, payload),
    onSuccess: (_saved, { tarea }) => {
      toast.success(tarea ? "Tarea actualizada." : "Tarea creada como borrador.");
      invalidate();
    },
  });
}

export function useDocenteTareaDelete(cursoId: number) {
  const invalidate = useInvalidateTareas(cursoId);
  return useMutation({
    mutationFn: (tareaId: number) => deleteCursoTarea(tareaId),
    onSuccess: () => {
      toast.success("Tarea eliminada.");
      invalidate();
    },
  });
}

export function useDocenteTareaEstado(cursoId: number) {
  const invalidate = useInvalidateTareas(cursoId);
  return useMutation({
    mutationFn: (tareaId: number) => updateCursoTareaEstado(tareaId, "borrador"),
    onSuccess: () => {
      toast.success("Tarea regresada a borrador.");
      invalidate();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "No se pudo regresar la tarea a borrador.")),
  });
}
