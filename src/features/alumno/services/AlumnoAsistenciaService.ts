import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { apiClient } from "@/services/ApiClient";
import type {
  AlumnoAsistenciaCursoResource,
  AlumnoAsistenciaSesionResource,
} from "@/features/alumno/types/AlumnoAsistencia";
import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";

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

function parseSesion(value: unknown): AlumnoAsistenciaSesionResource {
  if (
    !isRecord(value) ||
    (typeof value.sesion_id !== "string" && typeof value.sesion_id !== "number") ||
    typeof value.fecha !== "string" ||
    (typeof value.tema !== "string" && value.tema !== null) ||
    !isEstadoAsistencia(value.estado) ||
    (typeof value.observacion !== "string" && value.observacion !== null)
  ) {
    throw new Error("La API devolvió un registro de asistencia no válido.");
  }

  return {
    sesion_id: String(value.sesion_id),
    fecha: value.fecha,
    tema: value.tema,
    estado: value.estado,
    observacion: value.observacion,
  };
}

function parseMiAsistencia(value: unknown): AlumnoAsistenciaCursoResource {
  if (
    !isRecord(value) ||
    typeof value.curso_id !== "number" ||
    !Number.isSafeInteger(value.curso_id) ||
    value.curso_id < 1 ||
    (typeof value.porcentaje !== "number" &&
      value.porcentaje !== null) ||
    (typeof value.porcentaje === "number" &&
      !Number.isFinite(value.porcentaje)) ||
    !Array.isArray(value.sesiones)
  ) {
    throw new Error("La API devolvió el historial de asistencia con formato no válido.");
  }

  return {
    curso_id: value.curso_id,
    presentes: nonNegativeInteger(value.presentes, "presentes"),
    retardos: nonNegativeInteger(value.retardos, "retardos"),
    ausencias: nonNegativeInteger(value.ausencias, "ausencias"),
    justificadas: nonNegativeInteger(value.justificadas, "justificadas"),
    porcentaje: value.porcentaje,
    sesiones: value.sesiones.map(parseSesion),
  };
}

export async function getMiAsistenciaCurso(
  cursoId: number,
): Promise<AlumnoAsistenciaCursoResource> {
  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/mi-asistencia`,
      { headers: getCursoAuthHeaders() },
    );

    if (!isRecord(response.data) || !isRecord(response.data.data)) {
      throw new Error("La API devolvió el historial de asistencia con formato no válido.");
    }

    return parseMiAsistencia(response.data.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo cargar tu historial de asistencia"));
  }
}
