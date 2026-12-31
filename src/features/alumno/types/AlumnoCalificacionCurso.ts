export type AlumnoCalificacionCursoTipo = "parcial" | "final";

export interface AlumnoCalificacionCursoRubroResource {
  id: number;
  nombre: string;
  porcentaje: number;
  calificacion: number | null;
}

export interface AlumnoCalificacionCursoActividadResource {
  id: number;
  rubro_id: number;
  tipo: string;
  titulo: string;
  puntaje_maximo: string;
  calificada: boolean;
  puntaje: string | null;
  comentarios: string | null;
  publicada_en: string | null;
}

export interface AlumnoCalificacionCursoData {
  curso_id: number;
  calificacion: number | null;
  tipo: AlumnoCalificacionCursoTipo;
  rubros: AlumnoCalificacionCursoRubroResource[];
  actividades: AlumnoCalificacionCursoActividadResource[];
}

export interface AlumnoCalificacionCursoResponse {
  data: AlumnoCalificacionCursoData;
}
