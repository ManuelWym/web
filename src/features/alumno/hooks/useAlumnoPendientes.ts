import { useQuery } from "@tanstack/react-query";
import { getAlumnoPendientes } from "@/features/alumno/services/AlumnoPendientesService";
import type { AlumnoPendiente, AlumnoPendientes } from "@/features/alumno/types/AlumnoPendiente";

export const alumnoPendientesQueryKey = ["alumno", "mis-pendientes"] as const;

/** Por ahora el web solo tiene páginas de tareas; los exámenes se omiten. */
function soloTareas(pendientes: AlumnoPendientes): AlumnoPendientes {
  const esTarea = (item: AlumnoPendiente) => item.tipo === "tarea";
  return {
    proximas: pendientes.proximas.filter(esTarea),
    vencidas: pendientes.vencidas.filter(esTarea),
  };
}

export function useAlumnoPendientes(enabled = true) {
  return useQuery({
    queryKey: alumnoPendientesQueryKey,
    queryFn: getAlumnoPendientes,
    select: soloTareas,
    enabled,
    // La API separa próximas y vencidas al responder: se vuelve a pedir cada minuto
    // para que una tarea que vence con la página abierta cambie de grupo.
    refetchInterval: 60_000,
  });
}

export type GrupoVencimientoId = "hoy" | "manana" | "semana" | "despues";

export interface GrupoVencimiento {
  id: GrupoVencimientoId;
  titulo: string;
  tareas: AlumnoPendiente[];
}

const GRUPOS: Array<Omit<GrupoVencimiento, "tareas">> = [
  { id: "hoy", titulo: "Vencen hoy" },
  { id: "manana", titulo: "Vencen mañana" },
  { id: "semana", titulo: "En los próximos 7 días" },
  { id: "despues", titulo: "Más adelante" },
];

function inicioDelDia(fecha: Date): number {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()).getTime();
}

const DIA_MS = 24 * 60 * 60 * 1000;

function grupoDe(fechaLimite: string, ahora: Date): GrupoVencimientoId {
  // Se compara por día del calendario local, no por horas restantes.
  const dias = Math.round(
    (inicioDelDia(new Date(fechaLimite)) - inicioDelDia(ahora)) / DIA_MS,
  );
  if (dias <= 0) return "hoy";
  if (dias === 1) return "manana";
  if (dias <= 7) return "semana";
  return "despues";
}

/**
 * Agrupa las próximas por vencimiento. Conserva el orden de la API (por fecha
 * límite) y omite los grupos vacíos.
 */
export function agruparPorVencimiento(
  proximas: AlumnoPendiente[],
  ahora: Date = new Date(),
): GrupoVencimiento[] {
  const porGrupo = new Map<GrupoVencimientoId, AlumnoPendiente[]>();
  for (const tarea of proximas) {
    const id = grupoDe(tarea.fecha_limite, ahora);
    porGrupo.set(id, [...(porGrupo.get(id) ?? []), tarea]);
  }
  return GRUPOS.map((grupo) => ({ ...grupo, tareas: porGrupo.get(grupo.id) ?? [] })).filter(
    (grupo) => grupo.tareas.length > 0,
  );
}
