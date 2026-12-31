import type {
  DocenteEntregaAlumnoResource,
  DocenteEntregaArchivoResource,
  DocenteEntregaArchivoDownloadResponse,
  DocenteEntregaResource,
  DocenteEntregaResponse,
} from "@/features/docente/types/DocenteEntrega";
import { isRecord } from "@/features/shared/utils/CursoParsers";
import { getCursoApiError, getCursoAuthHeaders } from "@/features/shared/utils/CursoApiUtils";
import { apiClient } from "@/services/ApiClient";

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

function parseEntregaAlumno(value: unknown): DocenteEntregaAlumnoResource {
  if (!isRecord(value)) {
    throw new Error("La API devolvió los datos del alumno con formato no válido.");
  }
  if (typeof value.numero_cuenta !== "string" || typeof value.nombre !== "string") {
    throw new Error("La API devolvió los datos del alumno con formato no válido.");
  }
  return {
    id: positive(value.id, "ID de alumno relacionado"),
    numero_cuenta: value.numero_cuenta,
    nombre: value.nombre,
  };
}

function parseEntregaArchivo(value: unknown): DocenteEntregaArchivoResource {
  if (
    !isRecord(value) ||
    typeof value.nombre_original !== "string" ||
    typeof value.mime !== "string" ||
    typeof value.tamano !== "number" ||
    !Number.isFinite(value.tamano) ||
    value.tamano < 0
  ) {
    throw new Error("La API devolvió un archivo de entrega con formato no válido.");
  }
  return {
    id: positive(value.id, "ID de archivo"),
    nombre_original: value.nombre_original,
    mime: value.mime,
    tamano: value.tamano,
  };
}

function parseEntrega(value: unknown): DocenteEntregaResource {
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
    alumno: parseEntregaAlumno(value.alumno),
    texto: value.texto,
    estado: value.estado,
    entregada_en: value.entregada_en,
    archivos: value.archivos.map(parseEntregaArchivo),
  };
}

function getOriginalFilename(contentDisposition: unknown): string | null {
  if (typeof contentDisposition !== "string") return null;

  const encodedName = contentDisposition.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1];
  const quotedName = contentDisposition.match(/filename\s*=\s*"([^"]+)"/i)?.[1];
  const plainName = contentDisposition.match(/filename\s*=\s*([^;]+)/i)?.[1];
  const rawName = encodedName ?? quotedName ?? plainName?.trim();
  if (!rawName) return null;

  let filename = rawName;
  if (encodedName) {
    try {
      filename = decodeURIComponent(encodedName.trim());
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
    }
  }

  const basename = filename.split(/[\\/]/).pop() ?? "";
  const safeFilename = Array.from(basename)
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join("");
  return safeFilename || null;
}

export async function getDocenteEntrega(
  entregaId: number,
): Promise<DocenteEntregaResponse> {
  if (!Number.isSafeInteger(entregaId) || entregaId < 1) {
    throw new Error("El identificador de la entrega no es válido.");
  }

  try {
    const response = await apiClient.get<unknown>(
      `/entregas/${encodeURIComponent(entregaId)}`,
      { headers: getCursoAuthHeaders() },
    );
    if (!isRecord(response.data) || !("data" in response.data)) {
      throw new Error("La API devolvió la entrega con formato no válido.");
    }
    return {
      data: parseEntrega(response.data.data),
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo cargar la entrega"));
  }
}

export async function downloadDocenteEntregaArchivo(
  entregaId: number,
  archivoId: number,
): Promise<DocenteEntregaArchivoDownloadResponse> {
  if (!Number.isSafeInteger(entregaId) || entregaId < 1) {
    throw new Error("El identificador de la entrega no es válido.");
  }
  if (!Number.isSafeInteger(archivoId) || archivoId < 1) {
    throw new Error("El identificador del archivo no es válido.");
  }

  try {
    const response = await apiClient.get<Blob>(
      `/entregas/${encodeURIComponent(entregaId)}/archivos/${encodeURIComponent(archivoId)}`,
      {
        headers: {
          ...getCursoAuthHeaders(),
          Accept: "application/octet-stream, application/json",
        },
        responseType: "blob",
      },
    );
    const mime = response.headers["content-type"];
    return {
      archivo: response.data,
      nombre_original: getOriginalFilename(response.headers["content-disposition"]),
      mime: typeof mime === "string" ? mime : null,
    };
  } catch (error) {
    throw new Error(getCursoApiError(error, "No se pudo descargar el archivo de la entrega"));
  }
}
