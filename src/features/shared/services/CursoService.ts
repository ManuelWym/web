import type {
  Curso,
  CursoAlumno,
  CursoAlumnosFilters,
  CursoAlumnosPage,
  CursoSeccion,
  MisCursosGrupo,
} from "@/features/shared/types/Curso";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import {
  isRecord,
  parseAlumnosPage,
  parseCurso,
  parseGrupo,
  parseSeccion,
  unwrapData,
} from "@/features/shared/utils/CursoParsers";
import { apiClient } from "@/services/ApiClient";

export async function getCurso(id: number): Promise<Curso> {
  try {
    const response = await apiClient.get<unknown>(`/cursos/${encodeURIComponent(id)}`, {
      headers: getCursoAuthHeaders(),
    });
    const value = unwrapData(response.data);
    if (!isRecord(value)) throw new Error("La API devolvió el detalle del curso con formato no válido.");

    return parseCurso(value, parseGrupo(value.grupo));
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo cargar el curso"));
  }
}

export async function listMisCursos(): Promise<MisCursosGrupo[]> {
  try {
    const response = await apiClient.get<unknown>("/mis-cursos", { headers: getCursoAuthHeaders() });
    const data = unwrapData(response.data);
    if (!Array.isArray(data)) throw new Error("La API devolvió una lista de cursos no válida.");

    return data.map((item) => {
      if (!isRecord(item) || !Array.isArray(item.cursos)) {
        throw new Error("La API devolvió un grupo de cursos no válido.");
      }
      const grupo = parseGrupo(item.grupo);
      return { grupo, cursos: item.cursos.map((curso) => parseCurso(curso, grupo)) };
    });
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar tus cursos"));
  }
}

export async function listCursoAlumnos(
  id: number,
  filters: CursoAlumnosFilters,
): Promise<CursoAlumnosPage> {
  try {
    const response = await apiClient.get<unknown>(`/cursos/${encodeURIComponent(id)}/alumnos`, {
      headers: getCursoAuthHeaders(),
      params: filters,
    });
    return parseAlumnosPage(response.data);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar los alumnos del curso"));
  }
}

export async function listTodosCursoAlumnos(id: number): Promise<CursoAlumno[]> {
  const firstPage = await listCursoAlumnos(id, { page: 1 });
  if (firstPage.meta.last_page === 1) return firstPage.data;

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.meta.last_page - 1 }, (_, index) =>
      listCursoAlumnos(id, { page: index + 2 }),
    ),
  );

  return [...firstPage.data, ...remainingPages.flatMap((page) => page.data)];
}

export async function listCursoSecciones(id: number): Promise<CursoSeccion[]> {
  try {
    const response = await apiClient.get<unknown>(`/cursos/${encodeURIComponent(id)}/contenido`, {
      headers: getCursoAuthHeaders(),
    });
    const data = unwrapData(response.data);
    const secciones = Array.isArray(data) ? data : isRecord(data) && Array.isArray(data.data) ? data.data : null;
    if (!secciones) throw new Error("La API devolvió una lista de secciones no válida.");
    return secciones.map(parseSeccion).sort((a, b) => a.orden - b.orden);
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudieron cargar las secciones"));
  }
}

export async function downloadCursoArchivo(materialId: string): Promise<Blob> {
  try {
    const response = await apiClient.get<Blob>(
      `/materiales/${encodeURIComponent(materialId)}/descargar`,
      {
        headers: getCursoAuthHeaders(),
        responseType: "blob",
      },
    );
    return response.data;
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo descargar el archivo"));
  }
}
