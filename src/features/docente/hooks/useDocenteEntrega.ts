import { useQuery } from "@tanstack/react-query";
import { getDocenteEntrega } from "@/features/docente/services/DocenteEntregaService";

export function useDocenteEntrega(entregaId: number | null) {
  return useQuery({
    queryKey: ["docente-entrega", entregaId],
    queryFn: () => {
      if (entregaId === null) {
        throw new Error("El identificador de la entrega no es válido.");
      }
      return getDocenteEntrega(entregaId);
    },
    enabled: entregaId !== null,
  });
}
