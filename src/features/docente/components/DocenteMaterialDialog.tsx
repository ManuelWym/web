import { useState, type SubmitEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteCursoDialog } from "@/features/docente/components/DocenteCursoDialog";
import { useDocenteMaterialSave } from "@/features/docente/hooks/useDocenteMateriales";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { CursoMaterial } from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";
import { getEditorText, isHttpUrl } from "@/features/shared/utils/CursoTextUtils";

interface DocenteMaterialDialogProps {
  cursoId: number;
  seccionId: string;
  material: CursoMaterial | null;
  onClose: () => void;
}

export function DocenteMaterialDialog({ cursoId, seccionId, material, onClose }: DocenteMaterialDialogProps) {
  const saveMutation = useDocenteMaterialSave(cursoId);
  const [tipo, setTipo] = useState<"texto" | "enlace">(material?.tipo === "enlace" ? "enlace" : "texto");
  const [titulo, setTitulo] = useState(material?.titulo ?? "");
  const [contenido, setContenido] = useState(
    material?.tipo === "texto" ? getEditorText(material.contenido ?? "") : "",
  );
  const [url, setUrl] = useState(material?.url ?? "");
  const [error, setError] = useState("");

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = titulo.trim();
    const text = contenido.trim();
    const address = url.trim();

    if (!title) {
      setError("El título es obligatorio.");
      return;
    }
    if (tipo === "texto" && !text) {
      setError("El contenido del texto es obligatorio.");
      return;
    }
    if (tipo === "enlace" && !isHttpUrl(address)) {
      setError("La URL debe ser válida y comenzar con http:// o https://.");
      return;
    }

    setError("");
    try {
      if (material) {
        const payload = tipo === "texto" ? { titulo: title, contenido: text } : { titulo: title, url: address };
        await saveMutation.mutateAsync({ material, payload });
      } else {
        const payload = tipo === "texto"
          ? { tipo, titulo: title, contenido: text }
          : { tipo, titulo: title, url: address };
        await saveMutation.mutateAsync({ material: null, seccionId, payload });
      }
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo guardar el material."));
    }
  };

  return (
    <DocenteCursoDialog
      titleId="course-material-dialog-title"
      title={material ? "Editar material" : "Agregar material"}
      description={material ? "Actualiza el contenido del material." : "El material se guardará como borrador."}
      onClose={onClose}
    >
      <form className="course-sections-form" onSubmit={submit}>
        {!material && (
          <label>
            Tipo de material
            <select
              value={tipo}
              onChange={(event) => { setTipo(event.target.value === "enlace" ? "enlace" : "texto"); setError(""); }}
            >
              <option value="texto">Texto</option>
              <option value="enlace">Enlace</option>
            </select>
          </label>
        )}
        <label>
          Título <span aria-hidden="true">*</span>
          <input
            required
            maxLength={150}
            value={titulo}
            onChange={(event) => { setTitulo(event.target.value); setError(""); }}
            placeholder="Ej. Lectura de la unidad"
          />
        </label>
        {tipo === "texto" ? (
          <label>
            Contenido <span aria-hidden="true">*</span>
            <textarea
              required
              maxLength={100000}
              rows={8}
              value={contenido}
              onChange={(event) => { setContenido(event.target.value); setError(""); }}
              placeholder="Escribe aquí la explicación o lectura para tus alumnos."
            />
            <small>Editor de texto básico. El contenido se limpia en el servidor antes de guardarse.</small>
          </label>
        ) : (
          <label>
            URL <span aria-hidden="true">*</span>
            <input
              type="url"
              required
              maxLength={2048}
              value={url}
              onChange={(event) => { setUrl(event.target.value); setError(""); }}
              placeholder="https://ejemplo.com/recurso"
            />
            <small>Usa una dirección que comience con http:// o https://.</small>
          </label>
        )}
        {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            <Save aria-hidden="true" /> {saveMutation.isPending ? "Guardando..." : "Guardar material"}
          </Button>
        </div>
      </form>
    </DocenteCursoDialog>
  );
}
