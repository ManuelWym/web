import type {
  EstadoAsistencia,
} from "@/features/docente/types/AsistenciaResource";

export interface AsistenciaAreaGradientRegistro {
  sesion_id: string;
  fecha: string;
  estado: EstadoAsistencia;
}

export interface AsistenciaAreaGradientSesion {
  id: string;
  fecha: string;
}

export interface DocenteAsistenciaAreaGradientChartProps {
  registros: AsistenciaAreaGradientRegistro[];
  sesiones: AsistenciaAreaGradientSesion[];
  alcance?: "grupo" | "alumno";
}
