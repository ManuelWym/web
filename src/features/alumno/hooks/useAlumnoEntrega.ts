import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createAlumnoEntrega,
  deleteAlumnoEntrega,
  getAlumnoEntrega,
  updateAlumnoEntrega,
} from "@/features/alumno/services/AlumnoEntregaService";
import { alumnoPendientesQueryKey } from "@/features/alumno/hooks/useAlumnoPendientes";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

export function alumnoEntregaQueryKey(tareaId: number) {
  return ["alumno-entrega", tareaId] as const;
}

export function useAlumnoEntrega(tareaId: number) {
  return useQuery({
    queryKey: alumnoEntregaQueryKey(tareaId),
    queryFn: () => getAlumnoEntrega(tareaId),
  });
}

export function useAlumnoEntregaSave(tareaId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      formData,
      exists,
    }: {
      formData: FormData;
      exists: boolean;
    }) =>
      exists
        ? updateAlumnoEntrega(tareaId, formData)
        : createAlumnoEntrega(tareaId, formData),
    onSuccess: (saved, { exists }) => {
      toast.success(exists ? "Entrega modificada." : "Tarea entregada.");
      queryClient.setQueryData(alumnoEntregaQueryKey(tareaId), saved);
      void queryClient.invalidateQueries({ queryKey: alumnoEntregaQueryKey(tareaId) });
      void queryClient.invalidateQueries({ queryKey: ["curso-tareas", "alumno"] });
      void queryClient.invalidateQueries({ queryKey: alumnoPendientesQueryKey });
    },
  });
}

export function useAlumnoEntregaDelete(tareaId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteAlumnoEntrega(tareaId),
    onSuccess: () => {
      toast.success("Entrega retirada. La tarea volvió a estar pendiente.");
      queryClient.setQueryData(alumnoEntregaQueryKey(tareaId), null);
      void queryClient.invalidateQueries({ queryKey: alumnoEntregaQueryKey(tareaId) });
      void queryClient.invalidateQueries({ queryKey: ["curso-tareas", "alumno"] });
      void queryClient.invalidateQueries({ queryKey: alumnoPendientesQueryKey });
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "No se pudo retirar tu entrega.")),
  });
}
