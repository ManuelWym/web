import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CursoMaterial } from "@/features/shared/types/Curso";

interface CursoMaterialDownloadButtonProps {
  material: CursoMaterial;
  downloading: boolean;
  onDownload: (material: CursoMaterial) => void;
}

export function CursoMaterialDownloadButton({
  material,
  downloading,
  onDownload,
}: CursoMaterialDownloadButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-label={`Descargar ${material.nombre_original ?? material.titulo}`}
      disabled={downloading}
      onClick={() => onDownload(material)}
    >
      <Download aria-hidden="true" /> {downloading ? "Descargando..." : "Descargar"}
    </Button>
  );
}
