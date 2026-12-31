export type AlumnoPendienteTipo = "tarea" | "examen";

export interface AlumnoPendienteCurso {
  id: number;
  materia: string;
}

export interface AlumnoPendiente {
  id: number;
  tipo: AlumnoPendienteTipo;
  titulo: string;
  /** Solo los exámenes tienen fecha de apertura. */
  abre_en: string | null;
  /** En un examen es la fecha de cierre. */
  fecha_limite: string;
  duracion_minutos: number | null;
  acepta_tardias: boolean;
  /** Texto con dos decimales, por ejemplo "10.00". */
  puntaje_maximo: string;
  curso: AlumnoPendienteCurso;
}

export interface AlumnoPendientes {
  /** Aún no vencen, ordenadas por fecha límite. */
  proximas: AlumnoPendiente[];
  /** Ya vencieron pero aceptan entregas tardías. */
  vencidas: AlumnoPendiente[];
}
