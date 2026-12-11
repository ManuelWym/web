export interface AsistenciaResource {
  "id": string,
  "alumno_id": string,
  "numero_cuenta": string,
  "nombre": string,
  "estado": EstadoAsistencia,
  "observacion": string | null
}

export interface SesionClaseResource {
      "id": string,
      "curso_id": string,
      "fecha": string,
      "tema": string | null,
      asistencias: AsistenciaResource[]
    }
export interface SesionesClaseResponse {
    data: SesionClaseResource[]
}

export interface SesionClaseDetalleResponse {
  data: SesionClaseResource;
}

export type EstadoAsistencia = "presente" | "ausente" | "retardo" | "justificado";
export type EstadoAsistenciaNoPresente = Exclude<EstadoAsistencia, "presente">;

export interface AsistenciaRegistroPayload {
  alumno_id: number;
  estado: EstadoAsistenciaNoPresente;
  observacion?: string | null;
}

export interface RegistrarSesionPayload {
  fecha: string;
  tema?: string | null;
  asistencias?: AsistenciaRegistroPayload[];
}

export interface RegistrarSesionResponse {
  message: string;
  sesion: SesionClaseResource;
}

export interface AsistenciaActualizacionPayload {
  alumno_id: number;
  estado: EstadoAsistencia;
  observacion?: string | null;
}

export interface ActualizarSesionPayload {
  tema?: string | null;
  asistencias?: AsistenciaActualizacionPayload[];
}

export interface ActualizarSesionResponse {
  message: string;
  sesion: SesionClaseResource;
}

export type OrdenAsistenciaCurso = "nombre" | "porcentaje";

export interface HistorialAsistenciaResource {
  sesion_id: string;
  fecha: string;
  estado: EstadoAsistencia;
  observacion: string | null;
}

export interface AlumnoResumenAsistenciaResource {
  alumno_id: number;
  numero_cuenta: string;
  nombre: string;
  presentes: number;
  retardos: number;
  ausencias: number;
  justificadas: number;
  porcentaje: number | null;
  historial: HistorialAsistenciaResource[];
}

export interface ResumenAsistenciaCursoResource {
  curso_id: number;
  total_sesiones: number;
  promedio_grupo: number | null;
  alumnos: AlumnoResumenAsistenciaResource[];
}

export interface ResumenAsistenciaCursoResponse {
  data: ResumenAsistenciaCursoResource;
}