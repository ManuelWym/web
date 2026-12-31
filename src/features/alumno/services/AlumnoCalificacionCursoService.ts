import type {
  AlumnoCalificacionCursoActividadResource,
  AlumnoCalificacionCursoData,
  AlumnoCalificacionCursoResponse,
  AlumnoCalificacionCursoRubroResource,
  AlumnoCalificacionCursoTipo,
} from "@/features/alumno/types/AlumnoCalificacionCurso";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10;
}

function parseRubro(value: unknown): AlumnoCalificacionCursoRubroResource {
  if (
    !isRecord(value) ||
    typeof value.id !== "number" ||
    !Number.isSafeInteger(value.id) ||
    value.id < 1 ||
    typeof value.nombre !== "string" ||
    typeof value.porcentaje !== "number" ||
    !Number.isSafeInteger(value.porcentaje) ||
    value.porcentaje < 1 ||
    value.porcentaje > 100 ||
    (value.calificacion !== null && !isScore(value.calificacion))
  ) {
    throw new Error("La API devolvió un rubro de calificación con formato no válido.");
  }
  return {
    id: value.id,
    nombre: value.nombre,
    porcentaje: value.porcentaje,
    calificacion: value.calificacion,
  };
}

function parseActividad(
  value: unknown,
): AlumnoCalificacionCursoActividadResource {
  if (
    !isRecord(value) ||
    typeof value.id !== "number" ||
    !Number.isSafeInteger(value.id) ||
    value.id < 1 ||
    typeof value.rubro_id !== "number" ||
    !Number.isSafeInteger(value.rubro_id) ||
    value.rubro_id < 1 ||
    typeof value.tipo !== "string" ||
    typeof value.titulo !== "string" ||
    typeof value.puntaje_maximo !== "string" ||
    typeof value.calificada !== "boolean" ||
    (typeof value.puntaje !== "string" && value.puntaje !== null) ||
    (typeof value.comentarios !== "string" && value.comentarios !== null) ||
    (typeof value.publicada_en !== "string" && value.publicada_en !== null)
  ) {
    throw new Error("La API devolvió una actividad de calificación con formato no válido.");
  }
  return {
    id: value.id,
    rubro_id: value.rubro_id,
    tipo: value.tipo,
    titulo: value.titulo,
    puntaje_maximo: value.puntaje_maximo,
    calificada: value.calificada,
    puntaje: value.puntaje,
    comentarios: value.comentarios,
    publicada_en: value.publicada_en,
  };
}

function parseCalificacionCurso(value: unknown): AlumnoCalificacionCursoData {
  if (
    !isRecord(value) ||
    typeof value.curso_id !== "number" ||
    !Number.isSafeInteger(value.curso_id) ||
    value.curso_id < 1 ||
    (value.calificacion !== null && !isScore(value.calificacion)) ||
    (value.tipo !== "parcial" && value.tipo !== "final") ||
    !Array.isArray(value.rubros) ||
    !Array.isArray(value.actividades)
  ) {
    throw new Error("La API devolvió la calificación del curso con formato no válido.");
  }

  const tipo: AlumnoCalificacionCursoTipo = value.tipo;
  return {
    curso_id: value.curso_id,
    calificacion: value.calificacion,
    tipo,
    rubros: value.rubros.map(parseRubro),
    actividades: value.actividades.map(parseActividad),
  };
}

export async function getAlumnoCalificacionCurso(
  cursoId: number,
): Promise<AlumnoCalificacionCursoResponse> {
  if (!Number.isSafeInteger(cursoId) || cursoId < 1) {
    throw new Error("El identificador del curso no es válido.");
  }

  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/mi-calificacion`,
      { headers: getCursoAuthHeaders() },
    );
    if (!isRecord(response.data) || !("data" in response.data)) {
      throw new Error("La API devolvió la calificación del curso con formato no válido.");
    }
    return {
      data: parseCalificacionCurso(response.data.data),
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo cargar tu calificación del curso"));
  }
}
