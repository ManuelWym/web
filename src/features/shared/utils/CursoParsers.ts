import type {
  Curso,
  CursoAlumno,
  CursoAlumnosPage,
  CursoDocente,
  CursoGrupo,
  CursoMaterial,
  CursoSeccion,
  CursoSemestre,
} from "@/features/shared/types/Curso";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function positive(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`La API devolvió un ${field} no válido.`);
  }
  return value;
}

export function unwrapData(value: unknown): unknown {
  return isRecord(value) && "data" in value ? value.data : value;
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

export function parseGrupo(value: unknown): CursoGrupo {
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

export function parseCurso(value: unknown, grupo: CursoGrupo): Curso {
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

export function parseAlumnosPage(value: unknown): CursoAlumnosPage {
  if (!isRecord(value) || !Array.isArray(value.data) || !isRecord(value.meta)) {
    throw new Error("La API devolvió una lista de alumnos no válida.");
  }

  const meta = value.meta;
  return {
    data: value.data.map((item): CursoAlumno => {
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
}

export function parseMaterial(value: unknown): CursoMaterial {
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

export function parseSeccion(value: unknown): CursoSeccion {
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

export function parseSeccionResponse(value: unknown): CursoSeccion {
  if (!isRecord(value) || !("seccion" in value)) {
    throw new Error("La API devolvió una sección con formato no válido.");
  }
  return parseSeccion(value.seccion);
}

export function parseMaterialResponse(value: unknown): CursoMaterial {
  if (!isRecord(value) || !("material" in value)) {
    throw new Error("La API devolvió un material con formato no válido.");
  }
  return parseMaterial(value.material);
}
