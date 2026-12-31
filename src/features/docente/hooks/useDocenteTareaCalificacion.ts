import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { saveDocenteTareaCalificacion } from "@/features/docente/services/DocenteTareaService";
import type { DocenteTareaCalificacionPayload } from "@/features/docente/types/DocenteTareaEntregas";

export function useDocenteTareaCalificacion(actividadId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      alumnoId,
      payload,
    }: {
      alumnoId: number;
      payload: DocenteTareaCalificacionPayload;
    }) => saveDocenteTareaCalificacion(actividadId, alumnoId, payload),
    onSuccess: () => {
      toast.success("Calificación guardada como borrador.");
      return queryClient.invalidateQueries({
        queryKey: ["docente-tarea-entregas", actividadId],
      });
    },
  });
}
