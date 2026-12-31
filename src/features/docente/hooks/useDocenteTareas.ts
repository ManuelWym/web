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
import { getCursoApiErrorMessages } from "@/features/shared/utils/CursoApiUtils";

export function useDocenteTareas(cursoId: number, filtro: TareaFiltro) {
  return useCursoTareas(cursoId, filtro, "docente");
}

function useInvalidateTareas(cursoId: number) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({
      queryKey: ["curso-tareas", "docente", cursoId],
    });
    void queryClient.invalidateQueries({
      queryKey: ["curso-tareas", "alumno", cursoId],
    });
  };
}

type SaveTareaVariables =
  | { tarea: Tarea; payload: TareaPayload }
  | { tarea: null; payload: TareaPayload };

export function useDocenteTareaSave(cursoId: number) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateTareas(cursoId);
  return useMutation({
    mutationFn: ({ tarea, payload }: SaveTareaVariables) =>
      tarea ? updateCursoTarea(tarea.id, payload) : createCursoTarea(cursoId, payload),
    onSuccess: (saved, { tarea }) => {
      toast.success(tarea ? "Tarea actualizada." : "Tarea creada como borrador.");
      invalidate();
      if (tarea) {
        queryClient.setQueryData(
          ["curso-tarea-detalle", "docente", saved.id],
          saved,
        );
        void queryClient.invalidateQueries({
          queryKey: ["curso-tarea-detalle", "alumno", saved.id],
        });
      }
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
    mutationFn: ({
      tareaId,
      estado,
    }: {
      tareaId: number;
      estado: "borrador" | "publicada";
    }) => updateCursoTareaEstado(tareaId, estado),
    onSuccess: (_saved, { estado }) => {
      toast.success(
        estado === "publicada"
          ? "Tarea publicada."
          : "Tarea regresada a borrador.",
      );
      invalidate();
    },
    onError: (error) =>
      toast.error(
        getCursoApiErrorMessages(
          error,
          "No se pudo cambiar el estado de la tarea.",
        ).join(" "),
      ),
  });
}
