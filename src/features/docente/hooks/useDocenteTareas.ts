import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createCursoTarea,
  deleteCursoTarea,
  updateCursoTarea,
  updateCursoTareaEstado,
} from "@/features/docente/services/DocenteTareaService";
import { useCursoTareas } from "@/features/shared/hooks/useCursoTareas";
import type { Tarea, TareaFiltro, TareaPayload } from "@/features/shared/types/Tarea";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

export function useDocenteTareas(cursoId: number, filtro: TareaFiltro) {
  return useCursoTareas(cursoId, filtro, "docente");
}

function useInvalidateTareas(cursoId: number) {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({
    queryKey: ["curso-tareas", "docente", cursoId],
  });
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
