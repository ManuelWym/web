export type EntregaEstado = "entregada" | "tardia";

export interface AlumnoEntregaArchivo {
  id: number;
  nombre_original: string;
  mime: string;
  tamano: number;
}

export interface AlumnoEntrega {
  id: number;
  actividad_id: number;
  alumno_id: number;
  texto: string | null;
  estado: EntregaEstado;
  entregada_en: string;
  archivos: AlumnoEntregaArchivo[];
}
