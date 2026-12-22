import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  copyCursoRubros,
  createCursoRubro,
  deleteCursoRubro,
  updateCursoRubro,
} from "@/features/docente/services/DocenteRubroService";
import { cursoRubrosQueryKey } from "@/features/shared/hooks/useCursoRubros";
import type { Rubro, RubroPayload } from "@/features/shared/types/Rubro";

type SaveRubroVariables =
  | { rubro: Rubro; payload: RubroPayload }
  | { rubro: null; payload: RubroPayload };

interface CopyRubroVariables {
  cursoOrigenId: number;
  confirmar: boolean;
}

function useInvalidateRubros(cursoId: number) {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: cursoRubrosQueryKey(cursoId) });
}

export function useDocenteRubroSave(cursoId: number) {
  const invalidate = useInvalidateRubros(cursoId);
  return useMutation({
    mutationFn: ({ rubro, payload }: SaveRubroVariables) =>
      rubro ? updateCursoRubro(rubro.id, payload) : createCursoRubro(cursoId, payload),
    onSuccess: (_saved, { rubro }) => {
      toast.success(rubro ? "Rubro actualizado." : "Rubro registrado.");
      invalidate();
    },
  });
}

export function useDocenteRubroDelete(cursoId: number) {
  const invalidate = useInvalidateRubros(cursoId);
  return useMutation({
    mutationFn: (rubroId: number) => deleteCursoRubro(rubroId),
    onSuccess: () => {
      toast.success("Rubro eliminado.");
      invalidate();
    },
  });
}

export function useDocenteRubroCopy(cursoId: number) {
  const invalidate = useInvalidateRubros(cursoId);
  return useMutation({
    mutationFn: ({ cursoOrigenId, confirmar }: CopyRubroVariables) =>
      copyCursoRubros(cursoId, cursoOrigenId, confirmar),
    onSuccess: () => {
      toast.success("Rubros copiados.");
      invalidate();
    },
  });
}
