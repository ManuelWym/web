export type DocenteEntregaEstado = "entregada" | "tardia";

export interface DocenteEntregaAlumnoResource {
  id: number;
  numero_cuenta: string;
  nombre: string;
}

export interface DocenteEntregaArchivoResource {
  id: number;
  nombre_original: string;
  mime: string;
  tamano: number;
}

export interface DocenteEntregaResource {
  id: number;
  actividad_id: number;
  alumno_id: number;
  alumno: DocenteEntregaAlumnoResource;
  texto: string | null;
  estado: DocenteEntregaEstado;
  entregada_en: string;
  archivos: DocenteEntregaArchivoResource[];
}

export interface DocenteEntregaResponse {
  data: DocenteEntregaResource;
}

export interface DocenteEntregaArchivoDownloadResponse {
  archivo: Blob;
  nombre_original: string | null;
  mime: string | null;
}
