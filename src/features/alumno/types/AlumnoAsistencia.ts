import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";

export interface AlumnoAsistenciaSesionResource {
  sesion_id: string;
  fecha: string;
  tema: string | null;
  estado: EstadoAsistencia;
  observacion: string | null;
}

export interface AlumnoAsistenciaCursoResource {
  curso_id: number;
  presentes: number;
  retardos: number;
  ausencias: number;
  justificadas: number;
  porcentaje: number | null;
  sesiones: AlumnoAsistenciaSesionResource[];
}
