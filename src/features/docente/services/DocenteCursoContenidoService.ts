import axios from "axios";
import type {
  CursoMaterial,
  CursoMaterialEstado,
  CursoMaterialNuevoPayload,
  CursoMaterialPayload,
  CursoSeccion,
  CursoSeccionPayload,
} from "@/features/shared/types/Curso";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import {
  isRecord,
  parseMaterialResponse,
  parseSeccionResponse,
} from "@/features/shared/utils/CursoParsers";
import { apiClient } from "@/services/ApiClient";

export class CursoSeccionConMaterialesError extends Error {
  readonly cantidad: number;

  constructor(cantidad: number) {
    super("La sección contiene materiales.");
    this.name = "CursoSeccionConMaterialesError";
    this.cantidad = cantidad;
  }
}

export async function createCursoSeccion(
  id: number,
  payload: CursoSeccionPayload,
): Promise<CursoSeccion> {
  try {
    const response = await apiClient.post<unknown>(
      `/cursos/${encodeURIComponent(id)}/secciones`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseSeccionResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo crear la sección"));
  }
}

export async function updateCursoSeccion(
  seccionId: string,
  payload: CursoSeccionPayload,
): Promise<CursoSeccion> {
  try {
    const response = await apiClient.put<unknown>(
      `/secciones/${encodeURIComponent(seccionId)}`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseSeccionResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo actualizar la sección"));
  }
}

export async function reorderCursoSecciones(
  cursoId: number,
  secciones: string[],
): Promise<void> {
  try {
    await apiClient.patch(
      `/cursos/${encodeURIComponent(cursoId)}/secciones/orden`,
      { secciones },
      { headers: getCursoAuthHeaders() },
    );
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo guardar el nuevo orden"));
  }
}

export async function deleteCursoSeccion(seccionId: string, confirmar = false): Promise<void> {
  try {
    await apiClient.delete(
      `/secciones/${encodeURIComponent(seccionId)}`,
      {
        headers: getCursoAuthHeaders(),
        params: confirmar ? { confirmar: 1 } : undefined,
      },
    );
  } catch (error) {
    if (
      !confirmar &&
      axios.isAxiosError(error) &&
      error.response?.status === 409 &&
      isRecord(error.response.data) &&
      typeof error.response.data.materiales === "number" &&
      Number.isSafeInteger(error.response.data.materiales) &&
      error.response.data.materiales > 0
    ) {
      throw new CursoSeccionConMaterialesError(error.response.data.materiales);
    }
    throw new Error(getCursoApiError(error, "No se pudo eliminar la sección"));
  }
}

export async function updateCursoSeccionMaterialesEstado(
  seccionId: string,
  estado: CursoMaterialEstado,
): Promise<void> {
  try {
    await apiClient.patch(
      `/secciones/${encodeURIComponent(seccionId)}/estado`,
      { estado },
      { headers: getCursoAuthHeaders() },
    );
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo actualizar la visibilidad de los materiales"));
  }
}

export async function createCursoMaterial(
  seccionId: string,
  payload: CursoMaterialNuevoPayload,
): Promise<CursoMaterial> {
  try {
    const response = await apiClient.post<unknown>(
      `/secciones/${encodeURIComponent(seccionId)}/materiales`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo crear el material"));
  }
}

export async function updateCursoMaterial(
  materialId: string,
  payload: CursoMaterialPayload,
): Promise<CursoMaterial> {
  try {
    const response = await apiClient.put<unknown>(
      `/materiales/${encodeURIComponent(materialId)}`,
      payload,
      { headers: getCursoAuthHeaders() },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo actualizar el material"));
  }
}

export async function moveCursoMaterial(
  materialId: string,
  seccionId: string,
  orden: number,
): Promise<void> {
  try {
    await apiClient.patch(
      `/materiales/${encodeURIComponent(materialId)}/mover`,
      { seccion_id: seccionId, orden },
      { headers: getCursoAuthHeaders() },
    );
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo mover el material"));
  }
}

export async function deleteCursoMaterial(materialId: string): Promise<void> {
  try {
    await apiClient.delete(`/materiales/${encodeURIComponent(materialId)}`, {
      headers: getCursoAuthHeaders(),
    });
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo eliminar el material"));
  }
}

export async function updateCursoMaterialEstado(
  materialId: string,
  estado: CursoMaterialEstado,
): Promise<CursoMaterial> {
  try {
    const response = await apiClient.patch<unknown>(
      `/materiales/${encodeURIComponent(materialId)}/estado`,
      { estado },
      { headers: getCursoAuthHeaders() },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo actualizar la visibilidad del material"));
  }
}

export async function uploadCursoArchivo(
  seccionId: string,
  titulo: string,
  archivo: File,
): Promise<CursoMaterial> {
  try {
    const formData = new FormData();
    formData.append("titulo", titulo);
    formData.append("archivo", archivo);
    const response = await apiClient.post<unknown>(
      `/secciones/${encodeURIComponent(seccionId)}/materiales/archivo`,
      formData,
      { headers: { ...getCursoAuthHeaders(), "Content-Type": "multipart/form-data" } },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo subir el archivo"));
  }
}

export async function replaceCursoArchivo(
  materialId: string,
  archivo: File,
): Promise<CursoMaterial> {
  try {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const response = await apiClient.post<unknown>(
      `/materiales/${encodeURIComponent(materialId)}/archivo`,
      formData,
      { headers: { ...getCursoAuthHeaders(), "Content-Type": "multipart/form-data" } },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo reemplazar el archivo"));
  }
}
