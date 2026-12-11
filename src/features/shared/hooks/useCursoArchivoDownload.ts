import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { downloadCursoArchivo } from "@/features/shared/services/CursoService";
import type { CursoMaterial } from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

function saveBlob(file: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export function useCursoArchivoDownload() {
  const mutation = useMutation({
    mutationFn: (material: CursoMaterial) => downloadCursoArchivo(material.id),
    onSuccess: (file, material) => saveBlob(file, material.nombre_original ?? material.titulo),
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo descargar el archivo.")),
  });

  return {
    download: (material: CursoMaterial) => mutation.mutate(material),
    downloadingId: mutation.isPending ? mutation.variables?.id ?? null : null,
  };
}
