import axios from "axios";
import type { ApiErrorResponse } from "@/features/auth/types/ApiErrorResponse";
import type {
  Curso,
  CursoAlumno,
  CursoAlumnosFilters,
  CursoAlumnosPage,
  CursoDocente,
  CursoGrupo,
  CursoSemestre,
  MisCursosGrupo,
  CursoSeccion,
  CursoSeccionPayload,
  CursoMaterial,
  CursoMaterialNuevoPayload,
  CursoMaterialPayload,
} from "@/features/cursos/types/Curso";
import { apiClient } from "@/services/ApiClient";

function getHeaders(): { Authorization: string } {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Tu sesión expiró. Inicia sesión para consultar tus cursos.");
  return { Authorization: `Bearer ${token}` };
}

function getError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  if (!error.response) return "No se pudo conectar con el servidor. Intenta de nuevo más tarde.";
  if (error.response.status === 403) return "No tienes permiso para realizar esta acción en el curso.";

  const validation = Object.values(error.response.data?.errors ?? {})
    .flat()
    .find((item) => typeof item === "string");
  return validation ?? error.response.data?.message ?? `${fallback} (HTTP ${error.response.status}).`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function parseSemestre(value: unknown): CursoSemestre {
  if (!isRecord(value) || typeof value.nombre !== "string") {
    throw new Error("La API devolvió un semestre no válido.");
  }

  return {
    id: positive(value.id, "ID de semestre"),
    numero: positive(value.numero, "número de semestre"),
    nombre: value.nombre,
  };
}

function parseGrupo(value: unknown): CursoGrupo {
  if (!isRecord(value) || typeof value.nombre !== "string") {
    throw new Error("La API devolvió un grupo no válido.");
  }

  return {
    id: positive(value.id, "ID de grupo"),
    semestre_id: positive(value.semestre_id, "ID de semestre"),
    nombre: value.nombre,
    turno: value.turno === "matutino" || value.turno === "vespertino" ? value.turno : null,
    semestre: parseSemestre(value.semestre),
  };
}

function parseDocente(value: unknown): CursoDocente | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value) || typeof value.nombre !== "string" || typeof value.numero_cuenta !== "string") {
    throw new Error("La API devolvió un docente no válido.");
  }

  return {
    id: positive(value.id, "ID de docente"),
    numero_cuenta: value.numero_cuenta,
    nombre: value.nombre,
  };
}

function parseCurso(value: unknown, grupo: CursoGrupo): Curso {
  if (!isRecord(value) || typeof value.nombre !== "string" || typeof value.clave !== "string") {
    throw new Error("La API devolvió un curso con formato no válido.");
  }

  const docenteId = value.docente_id;
  return {
    id: positive(value.id, "ID de curso"),
    materia_id: positive(value.materia_id, "ID de materia"),
    grupo_id: positive(value.grupo_id, "ID de grupo"),
    docente_id: docenteId == null ? null : positive(docenteId, "ID de docente"),
    nombre: value.nombre,
    clave: value.clave,
    grupo,
    docente: parseDocente(value.docente),
  };
}

function unwrapData(value: unknown): unknown {
  return isRecord(value) && "data" in value ? value.data : value;
}

export async function getCurso(id: number): Promise<Curso> {
  try {
    const response = await apiClient.get<unknown>(`/cursos/${encodeURIComponent(id)}`, {
      headers: getHeaders(),
    });
    const value = unwrapData(response.data);
    if (!isRecord(value)) throw new Error("La API devolvió el detalle del curso con formato no válido.");

    return parseCurso(value, parseGrupo(value.grupo));
  } catch (error) {
    throw new Error(getError(error, "No se pudo cargar el curso"));
  }
}

export async function listMisCursos(): Promise<MisCursosGrupo[]> {
  try {
    const response = await apiClient.get<unknown>("/mis-cursos", { headers: getHeaders() });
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
    throw new Error(getError(error, "No se pudieron cargar tus cursos"));
  }
}

export async function listCursoAlumnos(
  id: number,
  filters: CursoAlumnosFilters,
): Promise<CursoAlumnosPage> {
  try {
    const response = await apiClient.get<unknown>(`/cursos/${encodeURIComponent(id)}/alumnos`, {
      headers: getHeaders(),
      params: filters,
    });
    if (!isRecord(response.data) || !Array.isArray(response.data.data) || !isRecord(response.data.meta)) {
      throw new Error("La API devolvió una lista de alumnos no válida.");
    }

    const meta = response.data.meta;
    return {
      data: response.data.data.map((item): CursoAlumno => {
        if (!isRecord(item) || typeof item.nombre !== "string" || typeof item.numero_cuenta !== "string") {
          throw new Error("La API devolvió un alumno no válido.");
        }
        return {
          alumno_id: positive(item.alumno_id, "ID de alumno"),
          numero_cuenta: item.numero_cuenta,
          nombre: item.nombre,
        };
      }),
      meta: {
        current_page: positive(meta.current_page, "número de página"),
        last_page: positive(meta.last_page, "número de última página"),
        per_page: positive(meta.per_page, "número de elementos por página"),
        total: typeof meta.total === "number" && meta.total >= 0 ? meta.total : 0,
      },
    };
  } catch (error) {
    throw new Error(getError(error, "No se pudieron cargar los alumnos del curso"));
  }
}

function parseSeccion(value: unknown): CursoSeccion {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    value.id.length === 0 ||
    typeof value.titulo !== "string" ||
    (typeof value.descripcion !== "string" && value.descripcion !== null && value.descripcion !== undefined)
  ) {
    throw new Error("La API devolvió una sección con formato no válido.");
  }

  return {
    id: value.id,
    curso_id: positive(value.curso_id, "ID de curso"),
    titulo: value.titulo,
    descripcion: typeof value.descripcion === "string" ? value.descripcion : null,
    orden: positive(value.orden, "orden de sección"),
    materiales: Array.isArray(value.materiales) ? value.materiales.map(parseMaterial) : [],
  };
}

function parseMaterial(value: unknown): CursoMaterial {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    value.id.length === 0 ||
    typeof value.seccion_id !== "string" ||
    typeof value.titulo !== "string" ||
    (value.tipo !== "texto" && value.tipo !== "enlace" && value.tipo !== "archivo") ||
    (value.estado !== "borrador" && value.estado !== "publicado") ||
    (typeof value.contenido !== "string" && value.contenido !== null) ||
    (typeof value.url !== "string" && value.url !== null) ||
    (typeof value.nombre_original !== "string" && value.nombre_original !== null)
  ) {
    throw new Error("La API devolvió un material con formato no válido.");
  }

  return {
    id: value.id,
    curso_id: positive(value.curso_id, "ID de curso"),
    seccion_id: value.seccion_id,
    tipo: value.tipo,
    titulo: value.titulo,
    contenido: value.contenido,
    url: value.url,
    estado: value.estado,
    orden: positive(value.orden, "orden de material"),
    nombre_original: value.nombre_original,
  };
}

function parseSeccionResponse(value: unknown): CursoSeccion {
  if (!isRecord(value) || !("seccion" in value)) {
    throw new Error("La API devolvió una sección con formato no válido.");
  }
  return parseSeccion(value.seccion);
}

function parseMaterialResponse(value: unknown): CursoMaterial {
  if (!isRecord(value) || !("material" in value)) {
    throw new Error("La API devolvió un material con formato no válido.");
  }
  return parseMaterial(value.material);
}

export async function listCursoSecciones(id: number): Promise<CursoSeccion[]> {
  try {
    const response = await apiClient.get<unknown>(`/cursos/${encodeURIComponent(id)}/contenido`, {
      headers: getHeaders(),
    });
    const data = unwrapData(response.data);
    const secciones = Array.isArray(data) ? data : isRecord(data) && Array.isArray(data.data) ? data.data : null;
    if (!secciones) throw new Error("La API devolvió una lista de secciones no válida.");
    return secciones.map(parseSeccion).sort((a, b) => a.orden - b.orden);
  } catch (error) {
    throw new Error(getError(error, "No se pudieron cargar las secciones"));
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
      { headers: getHeaders() },
    );
    return parseSeccionResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo crear la sección"));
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
      { headers: getHeaders() },
    );
    return parseSeccionResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo actualizar la sección"));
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
      { headers: getHeaders() },
    );
  } catch (error) {
    throw new Error(getError(error, "No se pudo guardar el nuevo orden"));
  }
}

export class CursoSeccionConMaterialesError extends Error {
  readonly cantidad: number;

  constructor(cantidad: number) {
    super("La sección contiene materiales.");
    this.name = "CursoSeccionConMaterialesError";
    this.cantidad = cantidad;
  }
}

export async function deleteCursoSeccion(seccionId: string, confirmar = false): Promise<void> {
  try {
    await apiClient.delete(
      `/secciones/${encodeURIComponent(seccionId)}`,
      {
        headers: getHeaders(),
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
    throw new Error(getError(error, "No se pudo eliminar la sección"));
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
      { headers: getHeaders() },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo crear el material"));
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
      { headers: getHeaders() },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo actualizar el material"));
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
      { headers: getHeaders() },
    );
  } catch (error) {
    throw new Error(getError(error, "No se pudo mover el material"));
  }
}

export async function deleteCursoMaterial(materialId: string): Promise<void> {
  try {
    await apiClient.delete(`/materiales/${encodeURIComponent(materialId)}`, {
      headers: getHeaders(),
    });
  } catch (error) {
    throw new Error(getError(error, "No se pudo eliminar el material"));
  }
}

export async function updateCursoMaterialEstado(
  materialId: string,
  estado: "borrador" | "publicado",
): Promise<CursoMaterial> {
  try {
    const response = await apiClient.patch<unknown>(
      `/materiales/${encodeURIComponent(materialId)}/estado`,
      { estado },
      { headers: getHeaders() },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo actualizar la visibilidad del material"));
  }
}

export async function updateCursoSeccionMaterialesEstado(
  seccionId: string,
  estado: "borrador" | "publicado",
): Promise<void> {
  try {
    await apiClient.patch(
      `/secciones/${encodeURIComponent(seccionId)}/materiales/estado`,
      { estado },
      { headers: getHeaders() },
    );
  } catch (error) {
    throw new Error(getError(error, "No se pudo actualizar la visibilidad de los materiales"));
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
      {
        headers: {
          ...getHeaders(),
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo subir el archivo"));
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
      {
        headers: {
          ...getHeaders(),
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return parseMaterialResponse(response.data);
  } catch (error) {
    throw new Error(getError(error, "No se pudo reemplazar el archivo"));
  }
}

export async function downloadCursoArchivo(materialId: string): Promise<Blob> {
  try {
    const response = await apiClient.get<Blob>(
      `/materiales/${encodeURIComponent(materialId)}/descargar`,
      {
        headers: getHeaders(),
        responseType: "blob",
      },
    );
    return response.data;
  } catch (error) {
    throw new Error(getError(error, "No se pudo descargar el archivo"));
  }
}
