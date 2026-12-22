export type TareaEstado = "borrador" | "programada" | "publicada";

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
}

export interface TareaPayload {
  titulo: string;
  instrucciones: string | null;
  rubro_id: number;
  puntaje_maximo: number;
  fecha_limite: string;
  acepta_tardias: boolean;
}
