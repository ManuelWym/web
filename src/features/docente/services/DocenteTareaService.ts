import axios from "axios";
import type { Tarea, TareaEstado, TareaPayload } from "@/features/shared/types/Tarea";
import type {
  DocenteTareaAlumnoEntregaResource,
  DocenteTareaCalificacionResource,
  DocenteTareaCalificacionPayload,
  DocenteTareaCalificacionResponse,
  DocenteTareaCalificacionEstado,
  DocenteTareaCalificacionEstadoPayload,
  DocenteTareaCalificacionEstadoResponse,
  DocenteTareaCalificacionesPublicacionResponse,
  DocenteTareaEntregasData,
  DocenteTareaEntregasFiltros,
  DocenteTareaEntregasResponse,
  DocenteTareaEntregaEstado,
  DocenteTareaEntregasResumen,
} from "@/features/docente/types/DocenteTareaEntregas";
import { parseTarea } from "@/features/shared/services/TareaService";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import {
  getCursoApiError,
  getCursoApiErrorMessages,
  getCursoAuthHeaders,
} from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

export class TareaDeleteBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TareaDeleteBlockedError";
  }
}

const ENTREGA_ESTADOS: DocenteTareaEntregaEstado[] = [
  "sin_entrega",
  "entregada",
  "tardia",
  "calificada",
];

function isDocenteTareaEntregaEstado(value: unknown): value is DocenteTareaEntregaEstado {
  return ENTREGA_ESTADOS.some((estado) => estado === value);
}

function nonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function parseTareaEntregasResumen(value: unknown): DocenteTareaEntregasResumen {
  if (!isRecord(value)) {
    throw new Error("La API devolvió el resumen de entregas con formato no válido.");
  }
  return {
    total_alumnos: nonNegativeInteger(value.total_alumnos, "total de alumnos"),
    entregaron: nonNegativeInteger(value.entregaron, "total de entregas"),
    faltan: nonNegativeInteger(value.faltan, "total de tareas pendientes"),
    por_calificar: nonNegativeInteger(value.por_calificar, "total por calificar"),
  };
}

function parseTareaCalificacion(value: unknown): DocenteTareaCalificacionResource | null {
  if (value === null) return null;
  if (
    !isRecord(value) ||
    typeof value.puntaje !== "string" ||
    (typeof value.comentarios !== "string" && value.comentarios !== null) ||
    (value.estado !== "borrador" && value.estado !== "publicada") ||
    (typeof value.publicada_en !== "string" && value.publicada_en !== null)
  ) {
    throw new Error("La API devolvió una calificación con formato no válido.");
  }
  return {
    id: nonNegativeInteger(value.id, "ID de calificación"),
    actividad_id: nonNegativeInteger(value.actividad_id, "ID de tarea de calificación"),
    alumno_id: nonNegativeInteger(value.alumno_id, "ID de alumno de calificación"),
    // Es null si el docente calificó al alumno sin que entregara.
    entrega_id:
      value.entrega_id === null
        ? null
        : nonNegativeInteger(value.entrega_id, "ID de entrega calificada"),
    puntaje: value.puntaje,
    comentarios: value.comentarios,
    estado: value.estado,
    publicada_en: value.publicada_en,
  };
}

function parseTareaAlumnoEntrega(value: unknown): DocenteTareaAlumnoEntregaResource {
  if (
    !isRecord(value) ||
    typeof value.numero_cuenta !== "string" ||
    typeof value.nombre !== "string" ||
    !isDocenteTareaEntregaEstado(value.estado) ||
    (typeof value.entregada_en !== "string" && value.entregada_en !== null)
  ) {
    throw new Error("La API devolvió un alumno con formato no válido.");
  }
  return {
    // Laravel envía los IDs como enteros, no como texto.
    alumno_id: nonNegativeInteger(value.alumno_id, "ID de alumno"),
    numero_cuenta: value.numero_cuenta,
    nombre: value.nombre,
    estado: value.estado,
    entrega_id:
      value.entrega_id === null
        ? null
        : nonNegativeInteger(value.entrega_id, "ID de entrega"),
    entregada_en: value.entregada_en,
    calificacion: parseTareaCalificacion(value.calificacion),
  };
}

function parseTareaEntregasResponse(value: unknown): DocenteTareaEntregasData {
  if (
    !isRecord(value) ||
    !isRecord(value.data) ||
    !Array.isArray(value.data.alumnos)
  ) {
    throw new Error("La API devolvió la lista de entregas con formato no válido.");
  }
  return {
    tarea_id: nonNegativeInteger(value.data.tarea_id, "ID de tarea"),
    resumen: parseTareaEntregasResumen(value.data.resumen),
    alumnos: value.data.alumnos.map(parseTareaAlumnoEntrega),
  };
}

function parseTareaResponse(value: unknown): Tarea {
  if (!isRecord(value) || !("tarea" in value)) {
    throw new Error("La API devolvió la tarea con formato no válido.");
  }
  return parseTarea(value.tarea);
}

export async function listDocenteTareaEntregas(
  tareaId: number,
  filtros: DocenteTareaEntregasFiltros = {},
): Promise<DocenteTareaEntregasResponse> {
  if (!Number.isSafeInteger(tareaId) || tareaId < 1) {
    throw new Error("El identificador de la tarea no es válido.");
  }
  if (filtros.buscar != null && filtros.buscar.length > 100) {
    throw new Error("La búsqueda no puede exceder 100 caracteres.");
  }

  try {
    const response = await apiClient.get<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}/entregas`,
      {
        headers: getCursoAuthHeaders(),
        params: {
          buscar: filtros.buscar ?? undefined,
          estado: filtros.estado ?? undefined,
        },
      },
    );
    return {
      data: parseTareaEntregasResponse(response.data),
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar las entregas de la tarea"));
  }
}

export async function saveDocenteTareaCalificacion(
  actividadId: number,
  alumnoId: number,
  payload: DocenteTareaCalificacionPayload,
): Promise<DocenteTareaCalificacionResponse> {
  if (!Number.isSafeInteger(actividadId) || actividadId < 1) {
    throw new Error("El identificador de la actividad no es válido.");
  }
  if (!Number.isSafeInteger(alumnoId) || alumnoId < 1) {
    throw new Error("El identificador del alumno no es válido.");
  }
  if (!Number.isFinite(payload.puntaje) || payload.puntaje < 0) {
    throw new Error("El puntaje debe ser un número mayor o igual a cero.");
  }
  if (payload.comentarios != null && typeof payload.comentarios !== "string") {
    throw new Error("Los comentarios deben ser texto.");
  }

  try {
    const response = await apiClient.put<unknown>(
      `/actividades/${encodeURIComponent(actividadId)}/calificaciones/${encodeURIComponent(alumnoId)}`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    if (
      !isRecord(response.data) ||
      typeof response.data.message !== "string" ||
      !("calificacion" in response.data)
    ) {
      throw new Error("La API devolvió la calificación con formato no válido.");
    }

    const calificacion = parseTareaCalificacion(response.data.calificacion);
    if (!calificacion) {
      throw new Error("La API devolvió la calificación con formato no válido.");
    }
    return {
      message: response.data.message,
      calificacion,
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo guardar la calificación"));
  }
}

export async function publishDocenteTareaCalificaciones(
  actividadId: number,
): Promise<DocenteTareaCalificacionesPublicacionResponse> {
  if (!Number.isSafeInteger(actividadId) || actividadId < 1) {
    throw new Error("El identificador de la actividad no es válido.");
  }

  try {
    const response = await apiClient.patch<unknown>(
      `/actividades/${encodeURIComponent(actividadId)}/calificaciones/publicar`,
      undefined,
      { headers: getCursoAuthHeaders() },
    );
    if (
      !isRecord(response.data) ||
      typeof response.data.message !== "string"
    ) {
      throw new Error("La API devolvió el resumen de publicación con formato no válido.");
    }

    return {
      message: response.data.message,
      publicadas: nonNegativeInteger(response.data.publicadas, "calificaciones publicadas"),
      fuera_de_rango: nonNegativeInteger(response.data.fuera_de_rango, "calificaciones fuera de rango"),
      sin_calificar: nonNegativeInteger(response.data.sin_calificar, "alumnos sin calificar"),
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron publicar las calificaciones"));
  }
}

export async function updateDocenteTareaCalificacionEstado(
  actividadId: number,
  alumnoId: number,
  payload: DocenteTareaCalificacionEstadoPayload,
): Promise<DocenteTareaCalificacionEstadoResponse> {
  if (!Number.isSafeInteger(actividadId) || actividadId < 1) {
    throw new Error("El identificador de la actividad no es válido.");
  }
  if (!Number.isSafeInteger(alumnoId) || alumnoId < 1) {
    throw new Error("El identificador del alumno no es válido.");
  }
  const estados: DocenteTareaCalificacionEstado[] = ["borrador", "publicada"];
  if (!estados.includes(payload.estado)) {
    throw new Error("El estado de la calificación no es válido.");
  }

  try {
    const response = await apiClient.patch<unknown>(
      `/actividades/${encodeURIComponent(actividadId)}/calificaciones/${encodeURIComponent(alumnoId)}/estado`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    if (
      !isRecord(response.data) ||
      typeof response.data.message !== "string" ||
      !("calificacion" in response.data)
    ) {
      throw new Error("La API devolvió la calificación con formato no válido.");
    }

    const calificacion = parseTareaCalificacion(response.data.calificacion);
    if (!calificacion) {
      throw new Error("La API devolvió la calificación con formato no válido.");
    }
    return {
      message: response.data.message,
      calificacion,
    };
  } catch (error) {
    throw new Error(
      getCursoApiError(error, "No se pudo actualizar el estado de la calificación"),
    );
  }
}

export async function createCursoTarea(cursoId: number, payload: TareaPayload): Promise<Tarea> {
  try {
    const response = await apiClient.post<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/tareas`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseTareaResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo registrar la tarea"));
  }
}

export async function updateCursoTarea(tareaId: number, payload: TareaPayload): Promise<Tarea> {
  try {
    const response = await apiClient.put<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseTareaResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo actualizar la tarea"));
  }
}

export async function updateCursoTareaEstado(
  tareaId: number,
  estado: TareaEstado,
): Promise<Tarea> {
  try {
    const response = await apiClient.patch<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}/estado`,
      { estado },
      { headers: getCursoAuthHeaders() },
    );
    return parseTareaResponse(response.data);
  } catch (error) {
    throw new Error(
      getCursoApiErrorMessages(
        error,
        "No se pudo cambiar el estado de la tarea",
      ).join(" "),
    );
  }
}

export async function deleteCursoTarea(tareaId: number): Promise<void> {
  try {
    await apiClient.delete(
      `/tareas/${encodeURIComponent(tareaId)}`,
      { headers: getCursoAuthHeaders() },
    );
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      throw new TareaDeleteBlockedError(
        getCursoApiError(error, "No se puede eliminar esta tarea."),
      );
    }
    throw new Error(getCursoApiError(error, "No se pudo eliminar la tarea"));
  }
}
