import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  actualizarSesionClase,
  listSesionesCurso,
  registrarSesionCurso,
} from "@/features/docente/services/DocenteAsistenciaService";
import type {
  ActualizarSesionPayload,
  RegistrarSesionPayload,
} from "@/features/docente/types/AsistenciaResource";

export const docenteSesionesQueryKey = (cursoId: number | null) =>
  ["docente", "cursos", cursoId, "sesiones"] as const;

export function useDocenteSesiones(curso_id: number | null) {
  const cursoValido = curso_id !== null && curso_id > 0;

  const sesionesQuery = useQuery({
    queryKey: docenteSesionesQueryKey(curso_id),
    queryFn: () => {
      if (!cursoValido) {
        throw new Error("Selecciona un curso válido.");
      }
      return listSesionesCurso(curso_id);
    },
    enabled: cursoValido,
  });

  return {
    sesiones: sesionesQuery.data ?? [],
    loading: sesionesQuery.isPending,
    error: sesionesQuery.error instanceof Error ? sesionesQuery.error.message : "",
  };
}

export function useDocenteSesionSave(cursoId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegistrarSesionPayload) => registrarSesionCurso(cursoId, payload),
    onSuccess: () => {
      toast.success("Asistencia registrada.");
      void queryClient.invalidateQueries({ queryKey: docenteSesionesQueryKey(cursoId) });
    },
  });
}

export function useDocenteSesionUpdate(cursoId: number, sesionId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ActualizarSesionPayload) => {
      if (sesionId === null) {
        throw new Error("No se encontró la sesión que se quiere actualizar.");
      }
      return actualizarSesionClase(sesionId, payload);
    },
    onSuccess: () => {
      toast.success("Asistencia actualizada.");
      void queryClient.invalidateQueries({ queryKey: docenteSesionesQueryKey(cursoId) });
      if (sesionId !== null) {
        void queryClient.invalidateQueries({ queryKey: ["docente", "sesiones", sesionId] });
      }
    },
  });
}