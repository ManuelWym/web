import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CursoSeccionConMaterialesError,
  createCursoSeccion,
  deleteCursoSeccion,
  reorderCursoSecciones,
  updateCursoSeccion,
} from "@/features/docente/services/DocenteCursoContenidoService";
import { cursoSeccionesQueryKey } from "@/features/shared/hooks/useCursoSecciones";
import type { CursoSeccion, CursoSeccionPayload } from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface SaveSeccionVariables {
  seccion: CursoSeccion | null;
  payload: CursoSeccionPayload;
}

interface DeleteSeccionVariables {
  seccionId: string;
  confirmar: boolean;
}

export function useDocenteSeccionSave(cursoId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ seccion, payload }: SaveSeccionVariables) => seccion
      ? updateCursoSeccion(seccion.id, payload)
      : createCursoSeccion(cursoId, payload),
    onSuccess: (_saved, { seccion }) => {
      void queryClient.invalidateQueries({ queryKey: cursoSeccionesQueryKey(cursoId) });
      toast.success(seccion ? "Sección actualizada." : "Sección agregada al final.");
    },
  });
}

export function useDocenteSeccionReorder(cursoId: number) {
  const queryClient = useQueryClient();
  const queryKey = cursoSeccionesQueryKey(cursoId);

  return useMutation({
    mutationFn: (reordered: CursoSeccion[]) =>
      reorderCursoSecciones(cursoId, reordered.map((item) => item.id)),
    onMutate: async (reordered) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CursoSeccion[]>(queryKey);
      queryClient.setQueryData<CursoSeccion[]>(
        queryKey,
        reordered.map((item, index) => ({ ...item, orden: index + 1 })),
      );
      return { previous };
    },
    onError: (error, _reordered, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      toast.error(getErrorMessage(error, "No se pudo guardar el nuevo orden."));
    },
    onSuccess: () => {
      toast.success("Orden actualizado.");
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useDocenteSeccionDelete(cursoId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ seccionId, confirmar }: DeleteSeccionVariables) =>
      deleteCursoSeccion(seccionId, confirmar),
    onSuccess: () => {
      toast.success("Sección eliminada.");
      void queryClient.invalidateQueries({ queryKey: cursoSeccionesQueryKey(cursoId) });
    },
    onError: (error, { confirmar }) => {
      if (error instanceof CursoSeccionConMaterialesError && !confirmar) return;
      toast.error(getErrorMessage(error, "No se pudo eliminar la sección."));
    },
  });
}
