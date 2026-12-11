import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";

export interface DocenteAsistenciaAreaChartProps {
  estados: EstadoAsistencia[];
  titulo?: string;
  descripcion?: string;
}
