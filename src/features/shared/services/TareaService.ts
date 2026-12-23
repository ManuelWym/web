import type {
  Tarea,
  TareaArchivoApoyo,
  TareaFiltro,
} from "@/features/shared/types/Tarea";
import { parseRubro } from "@/features/shared/services/RubroService";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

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

function parseArchivoApoyo(value: unknown): TareaArchivoApoyo {
  if (
    !isRecord(value) ||
    typeof value.nombre_original !== "string" ||
    (value.url !== undefined && value.url !== null && typeof value.url !== "string")
  ) {
    throw new Error("La API devolvió un archivo de apoyo no válido.");
  }
  return {
    id: positive(value.id, "ID de archivo de apoyo"),
    nombre_original: value.nombre_original,
    url: typeof value.url === "string" ? value.url : null,
  };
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
    archivos_apoyo: Array.isArray(value.archivos_apoyo)
      ? value.archivos_apoyo.map(parseArchivoApoyo)
      : [],
    mi_estado:
      value.mi_estado === "pendiente" ||
      value.mi_estado === "entregada" ||
      value.mi_estado === "tardia" ||
      value.mi_estado === "calificada"
        ? value.mi_estado
        : null,
    rubro:
      value.rubro && isRecord(value.rubro)
        ? parseRubro(value.rubro)
        : null,
  };
}

export async function listCursoTareas(
  cursoId: number,
  filtro: TareaFiltro,
): Promise<Tarea[]> {
  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/tareas`,
      {
        headers: getCursoAuthHeaders(),
        params: filtro ? { filtro } : undefined,
      },
    );
    if (!isRecord(response.data) || !Array.isArray(response.data.data)) {
      throw new Error("La API devolvió la lista de tareas con formato no válido.");
    }
    return response.data.data
      .filter((item) => isRecord(item) && item.tipo === "tarea")
      .map(parseTarea)
      .filter((tarea) => tarea.curso_id === cursoId);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar las tareas"));
  }
}

export async function getCursoTarea(tareaId: number): Promise<Tarea> {
  try {
    const response = await apiClient.get<unknown>(
      `/tareas/${encodeURIComponent(tareaId)}`,
      { headers: getCursoAuthHeaders() },
    );
    if (!isRecord(response.data) || !("data" in response.data)) {
      throw new Error("La API devolvió el detalle de la tarea con formato no válido.");
    }
    return parseTarea(response.data.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo cargar el detalle de la tarea"));
  }
}
