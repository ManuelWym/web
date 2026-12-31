export type DocenteTareaEntregaEstado =
  | "sin_entrega"
  | "entregada"
  | "tardia"
  | "calificada";

export type DocenteTareaEntregasEstadoFiltro = DocenteTareaEntregaEstado;

export interface DocenteTareaCalificacionResource {
  id: number;
  actividad_id: number;
  alumno_id: number;
  entrega_id: number | null;
  puntaje: string;
  comentarios: string | null;
  estado: "borrador" | "publicada";
  publicada_en: string | null;
}

export interface DocenteTareaCalificacionPayload {
  puntaje: number;
  comentarios?: string | null;
}

export interface DocenteTareaCalificacionResponse {
  message: string;
  calificacion: DocenteTareaCalificacionResource;
}

export type DocenteTareaCalificacionEstado = "borrador" | "publicada";

export interface DocenteTareaCalificacionEstadoPayload {
  estado: DocenteTareaCalificacionEstado;
}

export interface DocenteTareaCalificacionEstadoResponse {
  message: string;
  calificacion: DocenteTareaCalificacionResource;
}

export interface DocenteTareaCalificacionesPublicacionResponse {
  message: string;
  publicadas: number;
  fuera_de_rango: number;
  sin_calificar: number;
}

export interface DocenteTareaAlumnoEntregaResource {
  alumno_id: number;
  numero_cuenta: string;
  nombre: string;
  estado: DocenteTareaEntregaEstado;
  entrega_id: number | null;
  entregada_en: string | null;
  calificacion: DocenteTareaCalificacionResource | null;
}

export interface DocenteTareaEntregasResumen {
  total_alumnos: number;
  entregaron: number;
  faltan: number;
  por_calificar: number;
}

export interface DocenteTareaEntregasData {
  tarea_id: number;
  resumen: DocenteTareaEntregasResumen;
  alumnos: DocenteTareaAlumnoEntregaResource[];
}

export interface DocenteTareaEntregasResponse {
  data: DocenteTareaEntregasData;
}

export interface DocenteTareaEntregasFiltros {
  buscar?: string | null;
  estado?: DocenteTareaEntregasEstadoFiltro | null;
}
