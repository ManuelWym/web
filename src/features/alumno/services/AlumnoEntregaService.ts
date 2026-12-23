import axios from "axios";
import type { AlumnoEntrega } from "@/features/alumno/types/AlumnoEntrega";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function parseEntrega(value: unknown): AlumnoEntrega {
  if (
    !isRecord(value) ||
    (typeof value.texto !== "string" && value.texto !== null) ||
    (value.estado !== "entregada" && value.estado !== "tardia") ||
    typeof value.entregada_en !== "string" ||
    !Array.isArray(value.archivos)
  ) {
    throw new Error("La API devolvió la entrega con formato no válido.");
  }

  return {
    id: positive(value.id, "ID de entrega"),
    actividad_id: positive(value.actividad_id, "ID de tarea"),
    alumno_id: positive(value.alumno_id, "ID de alumno"),
    texto: value.texto,
    estado: value.estado,
    entregada_en: value.entregada_en,
    archivos: value.archivos.map((archivo) => {
      if (
        !isRecord(archivo) ||
        typeof archivo.nombre_original !== "string" ||
        typeof archivo.mime !== "string" ||
        typeof archivo.tamano !== "number" ||
        !Number.isFinite(archivo.tamano)
      ) {
        throw new Error("La API devolvió un archivo de entrega no válido.");
      }
      return {
        id: positive(archivo.id, "ID de archivo"),
        nombre_original: archivo.nombre_original,
        mime: archivo.mime,
        tamano: archivo.tamano,
      };
    }),
  };
}

function parseEntregaResponse(value: unknown): AlumnoEntrega {
  if (!isRecord(value) || !("entrega" in value)) {
    throw new Error("La API devolvió la entrega con formato no válido.");
  }
  return parseEntrega(value.entrega);
}

export async function getAlumnoEntrega(tareaId: number): Promise<AlumnoEntrega | null> {
  try {
    const response = await apiClient.get<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}/entrega`,
      { headers: getCursoAuthHeaders() },
    );
    if (!isRecord(response.data) || !("data" in response.data)) {
      throw new Error("La API devolvió la entrega con formato no válido.");
    }
    return parseEntrega(response.data.data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw new Error(getCursoApiError(error, "No se pudo cargar tu entrega"));
  }
}

export async function createAlumnoEntrega(
  tareaId: number,
  formData: FormData,
): Promise<AlumnoEntrega> {
  try {
    const response = await apiClient.post<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}/entrega`,
      formData,
      {
        headers: {
          ...getCursoAuthHeaders(),
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return parseEntregaResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo enviar tu entrega"));
  }
}

export async function updateAlumnoEntrega(
  tareaId: number,
  formData: FormData,
): Promise<AlumnoEntrega> {
  try {
    formData.append("_method", "PUT");
    const response = await apiClient.post<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}/entrega`,
      formData,
      {
        headers: {
          ...getCursoAuthHeaders(),
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return parseEntregaResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo modificar tu entrega"));
  }
}

export async function deleteAlumnoEntrega(tareaId: number): Promise<void> {
  try {
    await apiClient.delete(
      `/tareas/${encodeURIComponent(tareaId)}/entrega`,
      { headers: getCursoAuthHeaders() },
    );
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo retirar tu entrega"));
  }
}
