import type {
  CursoActividadCalificacionEstado,
  CursoAlumnoCalificacionActividadResource,
  CursoAlumnoCalificacionRubroResource,
  CursoAlumnoCalificacionesResource,
  CursoCalificacionTipo,
  CursoCalificacionesActividadResource,
  CursoCalificacionesData,
  CursoCalificacionesFiltros,
  CursoCalificacionesResponse,
  CursoCalificacionesRubroResource,
} from "@/features/shared/types/CursoCalificaciones";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10;
}

function parseCursoCalificacionesRubro(value: unknown): CursoCalificacionesRubroResource {
  if (
    !isRecord(value) ||
    typeof value.nombre !== "string" ||
    typeof value.porcentaje !== "number" ||
    !Number.isSafeInteger(value.porcentaje) ||
    value.porcentaje < 1 ||
    value.porcentaje > 100
  ) {
    throw new Error("La API devolvió un rubro de calificaciones con formato no válido.");
  }
  return {
    id: positive(value.id, "ID de rubro"),
    nombre: value.nombre,
    porcentaje: value.porcentaje,
  };
}

function parseCursoCalificacionesActividad(
  value: unknown,
): CursoCalificacionesActividadResource {
  if (
    !isRecord(value) ||
    typeof value.rubro_id !== "number" ||
    !Number.isSafeInteger(value.rubro_id) ||
    value.rubro_id < 1 ||
    typeof value.tipo !== "string" ||
    typeof value.titulo !== "string" ||
    typeof value.puntaje_maximo !== "string"
  ) {
    throw new Error("La API devolvió una actividad de calificaciones con formato no válido.");
  }
  return {
    id: positive(value.id, "ID de actividad"),
    rubro_id: value.rubro_id,
    tipo: value.tipo,
    titulo: value.titulo,
    puntaje_maximo: value.puntaje_maximo,
  };
}

function parseAlumnoRubro(value: unknown): CursoAlumnoCalificacionRubroResource {
  if (
    !isRecord(value) ||
    typeof value.nombre !== "string" ||
    typeof value.porcentaje !== "number" ||
    !Number.isSafeInteger(value.porcentaje) ||
    value.porcentaje < 1 ||
    value.porcentaje > 100 ||
    (value.calificacion !== null && !isScore(value.calificacion))
  ) {
    throw new Error("La API devolvió la calificación de un rubro con formato no válido.");
  }
  return {
    id: positive(value.id, "ID de rubro calificado"),
    nombre: value.nombre,
    porcentaje: value.porcentaje,
    calificacion: value.calificacion,
  };
}

function isActividadCalificacionEstado(
  value: unknown,
): value is CursoActividadCalificacionEstado {
  return value === "sin_calificar" || value === "borrador" || value === "publicada";
}

function parseAlumnoActividad(
  value: unknown,
): CursoAlumnoCalificacionActividadResource {
  if (
    !isRecord(value) ||
    !isActividadCalificacionEstado(value.estado) ||
    (typeof value.puntaje !== "string" && value.puntaje !== null)
  ) {
    throw new Error("La API devolvió la calificación de una actividad con formato no válido.");
  }
  return {
    actividad_id: positive(value.actividad_id, "ID de actividad calificada"),
    estado: value.estado,
    puntaje: value.puntaje,
  };
}

function parseAlumnoCalificaciones(value: unknown): CursoAlumnoCalificacionesResource {
  if (
    !isRecord(value) ||
    typeof value.numero_cuenta !== "string" ||
    typeof value.nombre !== "string" ||
    (value.calificacion !== null && !isScore(value.calificacion)) ||
    (value.tipo !== "parcial" && value.tipo !== "final") ||
    !Array.isArray(value.rubros) ||
    !Array.isArray(value.actividades)
  ) {
    throw new Error("La API devolvió las calificaciones de un alumno con formato no válido.");
  }
  const tipo: CursoCalificacionTipo = value.tipo;
  return {
    alumno_id: positive(value.alumno_id, "ID de alumno"),
    numero_cuenta: value.numero_cuenta,
    nombre: value.nombre,
    calificacion: value.calificacion,
    tipo,
    rubros: value.rubros.map(parseAlumnoRubro),
    actividades: value.actividades.map(parseAlumnoActividad),
  };
}

function parseCursoCalificaciones(value: unknown): CursoCalificacionesData {
  if (
    !isRecord(value) ||
    !Array.isArray(value.rubros) ||
    !Array.isArray(value.actividades) ||
    !Array.isArray(value.alumnos)
  ) {
    throw new Error("La API devolvió las calificaciones del curso con formato no válido.");
  }
  return {
    curso_id: positive(value.curso_id, "ID de curso"),
    rubros: value.rubros.map(parseCursoCalificacionesRubro),
    actividades: value.actividades.map(parseCursoCalificacionesActividad),
    alumnos: value.alumnos.map(parseAlumnoCalificaciones),
  };
}

export async function getCursoCalificaciones(
  cursoId: number,
  filtros: CursoCalificacionesFiltros = {},
): Promise<CursoCalificacionesResponse> {
  if (!Number.isSafeInteger(cursoId) || cursoId < 1) {
    throw new Error("El identificador del curso no es válido.");
  }
  if (filtros.buscar != null && filtros.buscar.length > 100) {
    throw new Error("La búsqueda no puede exceder 100 caracteres.");
  }
  if (
    filtros.orden != null &&
    filtros.orden !== "nombre" &&
    filtros.orden !== "calificacion"
  ) {
    throw new Error("El orden de las calificaciones no es válido.");
  }

  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/calificaciones`,
      {
        headers: getCursoAuthHeaders(),
        params: {
          buscar: filtros.buscar ?? undefined,
          orden: filtros.orden ?? undefined,
        },
      },
    );
    if (!isRecord(response.data) || !("data" in response.data)) {
      throw new Error("La API devolvió las calificaciones del curso con formato no válido.");
    }
    return {
      data: parseCursoCalificaciones(response.data.data),
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar las calificaciones del curso"));
  }
}
