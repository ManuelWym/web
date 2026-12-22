import axios from "axios";
import type { Rubro, RubroPayload } from "@/features/shared/types/Rubro";
import {
  parseCursoRubros,
  parseRubroResponse,
} from "@/features/shared/services/RubroService";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

export class RubroCopyConfirmationError extends Error {
  readonly cantidad: number;

  constructor(cantidad: number) {
    super("El curso destino ya tiene rubros.");
    this.name = "RubroCopyConfirmationError";
    this.cantidad = cantidad;
  }
}

export async function createCursoRubro(cursoId: number, payload: RubroPayload): Promise<Rubro> {
  try {
    const response = await apiClient.post<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/rubros`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseRubroResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo registrar el rubro"));
  }
}

export async function updateCursoRubro(rubroId: number, payload: RubroPayload): Promise<Rubro> {
  try {
    const response = await apiClient.put<unknown>(
      `/rubros/${encodeURIComponent(rubroId)}`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseRubroResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo actualizar el rubro"));
  }
}

export async function deleteCursoRubro(rubroId: number): Promise<void> {
  try {
    await apiClient.delete(
      `/rubros/${encodeURIComponent(rubroId)}`,
      { headers: getCursoAuthHeaders() },
    );
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo eliminar el rubro"));
  }
}

export async function copyCursoRubros(
  cursoId: number,
  cursoOrigenId: number,
  confirmar: boolean,
) {
  try {
    const response = await apiClient.post<unknown>(
      `/cursos/${encodeURIComponent(cursoId)}/rubros/copiar`,
      { curso_origen_id: cursoOrigenId, confirmar },
      { headers: getCursoAuthHeaders() },
    );
    return parseCursoRubros(response.data);
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 409 &&
      isRecord(error.response.data) &&
      typeof error.response.data.rubros === "number" &&
      Number.isSafeInteger(error.response.data.rubros) &&
      error.response.data.rubros > 0
    ) {
      throw new RubroCopyConfirmationError(error.response.data.rubros);
    }
    throw new Error(getCursoApiError(error, "No se pudieron copiar los rubros"));
  }
}
