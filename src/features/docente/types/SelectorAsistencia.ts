import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";

export interface SelectorAsistenciaProps {
  valor: EstadoAsistencia;
  onChange: (nuevoEstado: EstadoAsistencia) => void;
}
