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