import type { SesionClaseResource } from "@/features/docente/types/AsistenciaResource";

export interface DocenteTomarAsistenciaFormProps {
  cursoId: number;
  sesion: SesionClaseResource | null;
  onCancel: () => void;
  onSaved: () => void;
}
