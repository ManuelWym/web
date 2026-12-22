import axios from "axios";
import type { Tarea, TareaEstado, TareaPayload } from "@/features/shared/types/Tarea";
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

function parseTareaResponse(value: unknown): Tarea {
  if (!isRecord(value) || !("tarea" in value)) {
    throw new Error("La API devolvió la tarea con formato no válido.");
  }
  return parseTarea(value.tarea);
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
