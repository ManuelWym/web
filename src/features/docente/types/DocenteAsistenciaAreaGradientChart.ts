import type {
  ResumenAsistenciaCursoResource,
  SesionClaseResource,
} from "@/features/docente/types/AsistenciaResource";

export interface DocenteAsistenciaAreaGradientChartProps {
  resumen: ResumenAsistenciaCursoResource;
  sesiones: Pick<SesionClaseResource, "id" | "fecha">[];
}
