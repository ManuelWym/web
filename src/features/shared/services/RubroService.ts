import type { CursoRubros, Rubro } from "@/features/shared/types/Rubro";
import {
  isRecord,
  unwrapData,
} from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

export function parseRubro(value: unknown): Rubro {
  if (
    !isRecord(value) ||
    typeof value.nombre !== "string" ||
    typeof value.porcentaje !== "number" ||
    !Number.isSafeInteger(value.porcentaje) ||
    value.porcentaje < 1 ||
    value.porcentaje > 100
  ) {
    throw new Error("La API devolvió un rubro con formato no válido.");
  }

  return {
    id: positive(value.id, "ID de rubro"),
    curso_id: positive(value.curso_id, "ID de curso"),
    nombre: value.nombre,
    porcentaje: value.porcentaje,
  };
}

export function parseCursoRubros(value: unknown): CursoRubros {
  const data = unwrapData(value);
  if (
    !isRecord(data) ||
    !Array.isArray(data.rubros) ||
    typeof data.suma_porcentajes !== "number" ||
    !Number.isSafeInteger(data.suma_porcentajes) ||
    data.suma_porcentajes < 0 ||
    typeof data.suma_valida !== "boolean"
  ) {
    throw new Error("La API devolvió los rubros del curso con formato no válido.");
  }

  return {
    curso_id: positive(data.curso_id, "ID de curso"),
    rubros: data.rubros.map(parseRubro),
    suma_porcentajes: data.suma_porcentajes,
    suma_valida: data.suma_valida,
  };
}

export function parseRubroResponse(value: unknown): Rubro {
  if (!isRecord(value) || !("rubro" in value)) {
    throw new Error("La API devolvió el rubro con formato no válido.");
  }
  return parseRubro(value.rubro);
}

export async function getCursoRubros(cursoId: number): Promise<CursoRubros> {
  try {
    const response = await apiClient.get<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/rubros`,
      { headers: getCursoAuthHeaders() },
    );
    return parseCursoRubros(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar los rubros del curso"));
  }
}
