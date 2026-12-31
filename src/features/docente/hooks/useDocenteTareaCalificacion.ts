import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createElement } from "react";
import { toast } from "sonner";
import {
  publishDocenteTareaCalificaciones,
  saveDocenteTareaCalificacion,
  updateDocenteTareaCalificacionEstado,
} from "@/features/docente/services/DocenteTareaService";
import type {
  DocenteTareaCalificacionEstado,
  DocenteTareaCalificacionPayload,
} from "@/features/docente/types/DocenteTareaEntregas";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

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

export function usePublicarDocenteTareaCalificaciones(actividadId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => publishDocenteTareaCalificaciones(actividadId),
    onSuccess: (resumen) => {
      toast.success("Calificaciones publicadas:", {
        description: createElement(
          "div",
          null,
          createElement("div", null, `Publicadas: ${resumen.publicadas},`),
          createElement("div", null, `fuera de rango: ${resumen.fuera_de_rango},`),
          createElement("div", null, `sin calificar: ${resumen.sin_calificar}.`),
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: ["docente-tarea-entregas", actividadId],
      });
    },
    onError: (error) =>
      toast.error(
        getErrorMessage(error, "No se pudieron publicar las calificaciones."),
      ),
  });
}

export function useDocenteTareaCalificacionEstado(actividadId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      alumnoId,
      estado,
    }: {
      alumnoId: number;
      estado: DocenteTareaCalificacionEstado;
    }) =>
      updateDocenteTareaCalificacionEstado(actividadId, alumnoId, { estado }),
    onSuccess: ({ message }) => {
      toast.success(message);
      return queryClient.invalidateQueries({
        queryKey: ["docente-tarea-entregas", actividadId],
      });
    },
    onError: (error) =>
      toast.error(
        getErrorMessage(error, "No se pudo actualizar el estado de la calificación."),
      ),
  });
}
