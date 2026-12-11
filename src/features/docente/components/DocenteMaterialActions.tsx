import { ArrowDownUp, Eye, EyeOff, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CursoMaterialDownloadButton } from "@/features/shared/components/CursoMaterialDownloadButton";
import type { CursoMaterial } from "@/features/shared/types/Curso";

interface DocenteMaterialActionsProps {
  material: CursoMaterial;
  estadoBusy: boolean;
  downloading: boolean;
  onToggleEstado: (material: CursoMaterial) => void;
  onEdit: (material: CursoMaterial) => void;
  onDownload: (material: CursoMaterial) => void;
  onReplaceFile: (material: CursoMaterial) => void;
  onMove: (material: CursoMaterial) => void;
  onDelete: (material: CursoMaterial) => void;
}

export function DocenteMaterialActions({
  material,
  estadoBusy,
  downloading,
  onToggleEstado,
  onEdit,
  onDownload,
  onReplaceFile,
  onMove,
  onDelete,
}: DocenteMaterialActionsProps) {
  const publicado = material.estado === "publicado";

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={publicado ? `Ocultar ${material.titulo}` : `Publicar ${material.titulo}`}
        title={publicado ? "Ocultar material" : "Publicar material"}
        disabled={estadoBusy}
        onClick={() => onToggleEstado(material)}
      >
        {publicado ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </Button>
      {material.tipo !== "archivo" && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Editar ${material.titulo}`}
          onClick={() => onEdit(material)}
        >
          <Pencil aria-hidden="true" />
        </Button>
      )}
      {material.tipo === "archivo" && (
        <>
          <CursoMaterialDownloadButton material={material} downloading={downloading} onDownload={onDownload} />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Reemplazar archivo ${material.nombre_original ?? material.titulo}`}
            onClick={() => onReplaceFile(material)}
          >
            <RefreshCw aria-hidden="true" />
          </Button>
        </>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Mover o reordenar ${material.titulo}`}
        onClick={() => onMove(material)}
      >
        <ArrowDownUp aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Eliminar ${material.titulo}`}
        onClick={() => onDelete(material)}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </>
  );
}
