import { useSyncExternalStore } from "react";
import {
  getTareaSeccionMap,
  getTareaSeccionesVersion,
  subscribeTareaSecciones,
} from "@/features/shared/services/TareaSeccionStore";

export function useTareaSeccionStore(cursoId: number) {
  useSyncExternalStore(
    subscribeTareaSecciones,
    getTareaSeccionesVersion,
    getTareaSeccionesVersion,
  );
  return getTareaSeccionMap(cursoId);
}
