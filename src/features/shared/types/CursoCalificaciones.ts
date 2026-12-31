export type CursoCalificacionTipo = "parcial" | "final";

export type CursoActividadCalificacionEstado =
  | "sin_calificar"
  | "borrador"
  | "publicada";

export type CursoCalificacionesOrden = "nombre" | "calificacion";

export interface CursoCalificacionesRubroResource {
  id: number;
  nombre: string;
  porcentaje: number;
}

export interface CursoCalificacionesActividadResource {
  id: number;
  rubro_id: number;
  tipo: string;
  titulo: string;
  puntaje_maximo: string;
}

export interface CursoAlumnoCalificacionRubroResource {
  id: number;
  nombre: string;
  porcentaje: number;
  calificacion: number | null;
}

export interface CursoAlumnoCalificacionActividadResource {
  actividad_id: number;
  estado: CursoActividadCalificacionEstado;
  puntaje: string | null;
}

export interface CursoAlumnoCalificacionesResource {
  alumno_id: number;
  numero_cuenta: string;
  nombre: string;
  calificacion: number | null;
  tipo: CursoCalificacionTipo;
  rubros: CursoAlumnoCalificacionRubroResource[];
  actividades: CursoAlumnoCalificacionActividadResource[];
}

export interface CursoCalificacionesData {
  curso_id: number;
  rubros: CursoCalificacionesRubroResource[];
  actividades: CursoCalificacionesActividadResource[];
  alumnos: CursoAlumnoCalificacionesResource[];
}

export interface CursoCalificacionesResponse {
  data: CursoCalificacionesData;
}

export interface CursoCalificacionesFiltros {
  buscar?: string | null;
  orden?: CursoCalificacionesOrden | null;
}
