import { useState, type SubmitEvent } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteArchivoSave } from "@/features/docente/hooks/useDocenteMateriales";
import { CURSO_ARCHIVO_ACCEPT, validateCourseFile } from "@/features/docente/utils/DocenteArchivoUtils";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { CursoMaterial } from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

interface DocenteArchivoDialogProps {
  cursoId: number;
  seccionId: string;
  /** Material de tipo archivo a reemplazar; `null` para subir uno nuevo. */
  material: CursoMaterial | null;
  onClose: () => void;
}

export function DocenteArchivoDialog({ cursoId, seccionId, material, onClose }: DocenteArchivoDialogProps) {
  const saveMutation = useDocenteArchivoSave(cursoId);
  const [titulo, setTitulo] = useState(material?.titulo ?? "");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [error, setError] = useState("");
  const saving = saveMutation.isPending;

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = titulo.trim();
    if (!material && !title) {
      setError("El título es obligatorio.");
      return;
    }
    if (!archivo) {
      setError("Selecciona un archivo.");
      return;
    }
    const fileError = validateCourseFile(archivo);
    if (fileError) {
      setError(fileError);
      return;
    }

    setError("");
    try {
      await saveMutation.mutateAsync(material
        ? { material, archivo }
        : { material: null, seccionId, titulo: title, archivo });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo procesar el archivo."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-file-dialog-title"
      title={material ? "Reemplazar archivo" : "Subir archivo"}
      description={material
        ? "El archivo anterior se eliminará del almacenamiento."
        : "El material se guardará como borrador."}
      onClose={onClose}
    >
      <form className="course-sections-form" onSubmit={submit}>
        {!material && (
          <label>
            Título <span aria-hidden="true">*</span>
            <input
              required
              maxLength={150}
              value={titulo}
              onChange={(event) => { setTitulo(event.target.value); setError(""); }}
              placeholder="Ej. Presentación de la unidad"
            />
          </label>
        )}
        <label>
          Archivo <span aria-hidden="true">*</span>
          <input
            type="file"
            required
            accept={CURSO_ARCHIVO_ACCEPT}
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null;
              setArchivo(selected);
              setError(selected ? validateCourseFile(selected) ?? "" : "");
            }}
          />
          <small>
            Máximo 20 MB. El servidor también revisa el contenido real del archivo; cambiar la extensión no elude la validación.
          </small>
          {archivo && <small>{archivo.name} · {(archivo.size / (1024 * 1024)).toFixed(2)} MB</small>}
        </label>
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>
            <Upload aria-hidden="true" /> {saving ? "Subiendo..." : material ? "Reemplazar archivo" : "Subir archivo"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
