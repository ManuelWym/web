import axios from "axios";
import type { ApiErrorResponse } from "@/features/auth/types/ApiErrorResponse";
import type {
  ActualizarSesionPayload,
  ActualizarSesionResponse,
  AlumnoResumenAsistenciaResource,
  AsistenciaResource,
  HistorialAsistenciaResource,
  OrdenAsistenciaCurso,
  RegistrarSesionPayload,
  RegistrarSesionResponse,
  ResumenAsistenciaCursoResource,
  ResumenAsistenciaCursoResponse,
  SesionClaseDetalleResponse,
  SesionClaseResource,
  EstadoAsistencia,
} from "@/features/docente/types/AsistenciaResource";
import { apiClient } from "@/services/ApiClient";

function getHeaders(): { Authorization: string } {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Tu sesión expiró. Inicia sesión para continuar.");
  return { Authorization: `Bearer ${token}` };
}

function getError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return error instanceof Error ? error.message : fallback;
  }
  if (!error.response) return "No se pudo conectar con el servidor. Intenta de nuevo más tarde.";
  const validation = Object.values(error.response.data?.errors ?? {})
    .flat()
    .find((item) => typeof item === "string");
  return validation ?? error.response.data?.message ?? `${fallback} (HTTP ${error.response.status}).`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEstadoAsistencia(value: unknown): value is EstadoAsistencia {
  return value === "presente" ||
    value === "ausente" ||
    value === "retardo" ||
    value === "justificado";
}

function nonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(`La API devolvió un valor no válido para ${field}.`);
  }
  return value;
}

function parseAsistencia(value: unknown): AsistenciaResource {
  if (!isRecord(value) || !isEstadoAsistencia(value.estado)) {
    throw new Error("La API devolvió un registro de asistencia no válido.");
  }
  return {
    id: String(value.id ?? ""),
    alumno_id: String(value.alumno_id ?? ""),
    numero_cuenta: typeof value.numero_cuenta === "string" ? value.numero_cuenta : "",
    nombre: typeof value.nombre === "string" ? value.nombre : "",
    estado: value.estado,
    observacion: typeof value.observacion === "string" ? value.observacion : null,
  };
}

function parseHistorialAsistencia(value: unknown): HistorialAsistenciaResource {
  if (
    !isRecord(value) ||
    (typeof value.sesion_id !== "string" && typeof value.sesion_id !== "number") ||
    typeof value.fecha !== "string" ||
    !isEstadoAsistencia(value.estado) ||
    (typeof value.observacion !== "string" && value.observacion !== null)
  ) {
    throw new Error("La API devolvió un elemento del historial con formato no válido.");
  }

  return {
    sesion_id: String(value.sesion_id),
    fecha: value.fecha,
    estado: value.estado,
    observacion: value.observacion,
  };
}

function parseAlumnoResumenAsistencia(value: unknown): AlumnoResumenAsistenciaResource {
  if (
    !isRecord(value) ||
    typeof value.alumno_id !== "number" ||
    !Number.isSafeInteger(value.alumno_id) ||
    value.alumno_id <= 0 ||
    typeof value.numero_cuenta !== "string" ||
    typeof value.nombre !== "string" ||
    (typeof value.porcentaje !== "number" && value.porcentaje !== null) ||
    !Array.isArray(value.historial)
  ) {
    throw new Error("La API devolvió el resumen de un alumno con formato no válido.");
  }

  return {
    alumno_id: value.alumno_id,
    numero_cuenta: value.numero_cuenta,
    nombre: value.nombre,
    presentes: nonNegativeInteger(value.presentes, "presentes"),
    retardos: nonNegativeInteger(value.retardos, "retardos"),
    ausencias: nonNegativeInteger(value.ausencias, "ausencias"),
    justificadas: nonNegativeInteger(value.justificadas, "justificadas"),
    porcentaje: value.porcentaje,
    historial: value.historial.map(parseHistorialAsistencia),
  };
}

function parseResumenAsistenciaCurso(value: unknown): ResumenAsistenciaCursoResource {
  if (
    !isRecord(value) ||
    typeof value.curso_id !== "number" ||
    !Number.isSafeInteger(value.curso_id) ||
    value.curso_id <= 0 ||
    (typeof value.promedio_grupo !== "number" && value.promedio_grupo !== null) ||
    !Array.isArray(value.alumnos)
  ) {
    throw new Error("La API devolvió el resumen de asistencia del curso con formato no válido.");
  }

  return {
    curso_id: value.curso_id,
    total_sesiones: nonNegativeInteger(value.total_sesiones, "total de sesiones"),
    promedio_grupo: value.promedio_grupo,
    alumnos: value.alumnos.map(parseAlumnoResumenAsistencia),
  };
}

function parseSesionClase(value: unknown): SesionClaseResource {
  if (
    !isRecord(value) ||
    typeof value.fecha !== "string" ||
    (typeof value.tema !== "string" && value.tema !== null)
  ) {
    throw new Error("La API devolvió una sesión de clase con formato no válido.");
  }

  return {
    id: String(value.id ?? ""),
    curso_id: String(value.curso_id ?? ""),
    fecha: value.fecha,
    tema: value.tema,
    asistencias: Array.isArray(value.asistencias)
      ? value.asistencias.map(parseAsistencia)
      : [],
  };
}

function parseSesionMutationResponse(
  value: unknown,
): { message: string; sesion: SesionClaseResource } {
  if (!isRecord(value) || typeof value.message !== "string" || !isRecord(value.sesion)) {
    throw new Error("La API devolvió una respuesta de registro de sesión no válida.");
  }

  return {
    message: value.message,
    sesion: parseSesionClase(value.sesion),
  };
}

export async function listSesionesCurso(cursoId: number): Promise<SesionClaseResource[]> {
  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/sesiones`,
      { headers: getHeaders() }
    );

    if (!isRecord(response.data) || !Array.isArray(response.data.data)) {
      throw new Error("La API devolvió una lista de sesiones no válida.");
    }

    return response.data.data.map(parseSesionClase);
  } catch (error) {
    throw new Error(getError(error, "No se pudieron cargar las sesiones del curso"));
  }
}

export async function getResumenAsistenciaCurso(
  cursoId: number,
  orden?: OrdenAsistenciaCurso,
): Promise<ResumenAsistenciaCursoResource> {
  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/asistencia`,
      {
        headers: getHeaders(),
        params: orden ? { orden } : undefined,
      },
    );

    if (!isRecord(response.data) || !isRecord(response.data.data)) {
      throw new Error("La API devolvió el resumen de asistencia del curso con formato no válido.");
    }

    const resumenResponse: ResumenAsistenciaCursoResponse = {
      data: parseResumenAsistenciaCurso(response.data.data),
    };
    return resumenResponse.data;
  } catch (error) {
    throw new Error(getError(error, "No se pudo consultar el resumen de asistencia"));
  }
}

export async function getSesionClase(sesionId: string): Promise<SesionClaseResource> {
  try {
    const response = await apiClient.get<unknown>(
      `/sesiones/${encodeURIComponent(sesionId)}`,
      { headers: getHeaders() },
    );

    if (
      !isRecord(response.data) ||
      !isRecord(response.data.data)
    ) {
      throw new Error("La API devolvió el detalle de la sesión con formato no válido.");
    }

    const sesionResponse: SesionClaseDetalleResponse = {
      data: parseSesionClase(response.data.data),
    };
    return sesionResponse.data;
  } catch (error) {
    throw new Error(getError(error, "No se pudo cargar la sesión"));
  }
}

export async function registrarSesionCurso(
  cursoId: number,
  payload: RegistrarSesionPayload,
): Promise<RegistrarSesionResponse> {
  try {
    const response = await apiClient.post<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/sesiones`,
      payload,
      { headers: getHeaders() },
    );

    return parseSesionMutationResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo registrar la sesión"));
  }
}

export async function actualizarSesionClase(
  sesionId: string,
  payload: ActualizarSesionPayload,
): Promise<ActualizarSesionResponse> {
  try {
    const response = await apiClient.put<unknown>(
      `/sesiones/${encodeURIComponent(sesionId)}`,
      payload,
      { headers: getHeaders() },
    );

    return parseSesionMutationResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo actualizar la sesión"));
  }
}