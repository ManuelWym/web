import type {
  AlumnoPendiente,
  AlumnoPendientes,
} from "@/features/alumno/types/AlumnoPendiente";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function parsePendiente(value: unknown): AlumnoPendiente {
  if (
    !isRecord(value) ||
    (value.tipo !== "tarea" && value.tipo !== "examen") ||
    typeof value.titulo !== "string" ||
    (typeof value.abre_en !== "string" && value.abre_en !== null) ||
    typeof value.fecha_limite !== "string" ||
    (typeof value.duracion_minutos !== "number" && value.duracion_minutos !== null) ||
    typeof value.acepta_tardias !== "boolean" ||
    typeof value.puntaje_maximo !== "string" ||
    !isRecord(value.curso) ||
    typeof value.curso.materia !== "string"
  ) {
    throw new Error("La API devolvió un pendiente con formato no válido.");
  }

  return {
    id: positive(value.id, "ID de actividad"),
    tipo: value.tipo,
    titulo: value.titulo,
    abre_en: value.abre_en,
    fecha_limite: value.fecha_limite,
    duracion_minutos: value.duracion_minutos,
    acepta_tardias: value.acepta_tardias,
    puntaje_maximo: value.puntaje_maximo,
    curso: {
      id: positive(value.curso.id, "ID de curso"),
      materia: value.curso.materia,
    },
  };
}

function parsePendientesResponse(value: unknown): AlumnoPendientes {
  if (
    !isRecord(value) ||
    !isRecord(value.data) ||
    !Array.isArray(value.data.proximas) ||
    !Array.isArray(value.data.vencidas)
  ) {
    throw new Error("La API devolvió tus pendientes con formato no válido.");
  }
  return {
    proximas: value.data.proximas.map(parsePendiente),
    vencidas: value.data.vencidas.map(parsePendiente),
  };
}

export async function getAlumnoPendientes(): Promise<AlumnoPendientes> {
  try {
    const response = await apiClient.get<unknown>("/mis-pendientes", {
      headers: getCursoAuthHeaders(),
    });
    return parsePendientesResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar tus pendientes"));
  }
}
