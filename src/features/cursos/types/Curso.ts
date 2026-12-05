export interface CursoSemestre {
  id: number;
  numero: number;
  nombre: string;
}

export interface CursoGrupo {
  id: number;
  semestre_id: number;
  nombre: string;
  turno: "matutino" | "vespertino" | null;
  semestre: CursoSemestre;
}

export interface CursoDocente {
  id: number;
  numero_cuenta: string;
  nombre: string;
}

export interface Curso {
  id: number;
  materia_id: number;
  grupo_id: number;
  docente_id: number | null;
  nombre: string;
  clave: string;
  grupo: CursoGrupo;
  docente: CursoDocente | null;
}

export interface MisCursosGrupo {
  grupo: CursoGrupo;
  cursos: Curso[];
}

export interface CursoAlumno {
  alumno_id: number;
  numero_cuenta: string;
  nombre: string;
}

export interface CursoAlumnosFilters {
  buscar?: string;
  page?: number;
}

export interface CursoAlumnosPage {
  data: CursoAlumno[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface CursoSeccion {
  id: string;
  curso_id: number;
  titulo: string;
  descripcion: string | null;
  orden: number;
  materiales: CursoMaterial[];
}

export type CursoMaterialTipo = "texto" | "enlace" | "archivo";
export type CursoMaterialEstado = "borrador" | "publicado";

export interface CursoMaterial {
  id: string;
  curso_id: number;
  seccion_id: string;
  tipo: CursoMaterialTipo;
  titulo: string;
  contenido: string | null;
  url: string | null;
  estado: CursoMaterialEstado;
  orden: number;
  nombre_original: string | null;
}

export interface CursoSeccionPayload {
  titulo: string;
  descripcion?: string | null;
}

export interface CursoMaterialPayload {
  titulo: string;
  contenido?: string | null;
  url?: string | null;
}

export interface CursoMaterialNuevoPayload extends CursoMaterialPayload {
  tipo: Exclude<CursoMaterialTipo, "archivo">;
}
