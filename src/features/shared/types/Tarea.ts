import type { Rubro } from "@/features/shared/types/Rubro";

export type TareaEstado = "borrador" | "programada" | "publicada";
export type TareaMiEstado = "pendiente" | "entregada" | "tardia" | "calificada";

export interface TareaArchivoApoyo {
  id: number;
  nombre_original: string;
  url?: string | null;
}

export interface Tarea {
  id: number;
  curso_id: number;
  rubro_id: number;
  titulo: string;
  instrucciones: string | null;
  puntaje_maximo: number;
  fecha_limite: string;
  acepta_tardias: boolean;
  estado: TareaEstado;
  rubro?: Rubro | null;
  mi_estado?: TareaMiEstado | null;
  archivos_apoyo?: TareaArchivoApoyo[];
}

export type TareaFiltro = "" | "proximas" | "vencidas";

export interface TareaPayload {
  titulo: string;
  instrucciones: string | null;
  rubro_id: number;
  puntaje_maximo: number;
  fecha_limite: string;
  acepta_tardias: boolean;
}
