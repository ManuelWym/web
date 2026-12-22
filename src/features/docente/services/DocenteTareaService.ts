import axios from "axios";
import type { Tarea, TareaEstado, TareaPayload } from "@/features/shared/types/Tarea";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

export class TareaDeleteBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TareaDeleteBlockedError";
  }
}

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function parseNumber(value: unknown, field: string): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return number;
}

export function parseTarea(value: unknown): Tarea {
  if (
    !isRecord(value) ||
    typeof value.titulo !== "string" ||
    (typeof value.instrucciones !== "string" && value.instrucciones !== null) ||
    typeof value.fecha_limite !== "string" ||
    typeof value.acepta_tardias !== "boolean" ||
    (value.estado !== "borrador" &&
      value.estado !== "programada" &&
      value.estado !== "publicada") ||
    (value.tipo !== undefined && value.tipo !== "tarea")
  ) {
    throw new Error("La API devolvió una tarea con formato no válido.");
  }

  return {
    id: positive(value.id, "ID de tarea"),
    curso_id: positive(value.curso_id, "ID de curso"),
    rubro_id: positive(value.rubro_id, "ID de rubro"),
    titulo: value.titulo,
    instrucciones: value.instrucciones,
    puntaje_maximo: parseNumber(value.puntaje_maximo, "puntaje máximo"),
    fecha_limite: value.fecha_limite,
    acepta_tardias: value.acepta_tardias,
    estado: value.estado,
  };
}

function parseTareaResponse(value: unknown): Tarea {
  if (!isRecord(value) || !("tarea" in value)) {
    throw new Error("La API devolvió la tarea con formato no válido.");
  }
  return parseTarea(value.tarea);
}

export async function listCursoTareas(cursoId: number): Promise<Tarea[]> {
  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/tareas`,
      { headers: getCursoAuthHeaders() },
    );
    if (!isRecord(response.data) || !Array.isArray(response.data.data)) {
      throw new Error("La API devolvió la lista de tareas con formato no válido.");
    }
    return response.data.data
      .map(parseTarea)
      .filter((tarea) => tarea.curso_id === cursoId);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar las tareas"));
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
    throw new Error(getCursoApiError(error, "No se pudo cambiar el estado de la tarea"));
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
