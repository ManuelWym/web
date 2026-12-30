import { useState, type SubmitEvent } from "react";
import { Paperclip, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useAlumnoEntrega,
  useAlumnoEntregaDelete,
  useAlumnoEntregaSave,
} from "@/features/alumno/hooks/useAlumnoEntrega";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import type { Tarea } from "@/features/shared/types/Tarea";
import { getCursoApiErrorMessages } from "@/features/shared/utils/CursoApiUtils";
import "./AlumnoEntregaPanel.css";

interface AlumnoEntregaPanelProps {
  tarea: Tarea;
}

const FILE_EXTENSIONS = [
  "pdf", "doc", "docx", "odt", "rtf", "txt",
  "xls", "xlsx", "ods", "csv",
  "ppt", "pptx", "odp",
  "jpg", "jpeg", "png", "gif", "webp",
  "mp3", "mp4", "zip", "7z",
];
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_FILES = 5;
const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AlumnoEntregaPanel({ tarea }: AlumnoEntregaPanelProps) {
  const query = useAlumnoEntrega(tarea.id);
  const saveMutation = useAlumnoEntregaSave(tarea.id);
  const deleteMutation = useAlumnoEntregaDelete(tarea.id);
  const [archivos, setArchivos] = useState<File[]>([]);
  const [eliminar, setEliminar] = useState<Set<number>>(new Set());
  const [error, setError] = useState("");
  const [confirmRetirar, setConfirmRetirar] = useState(false);
  const [ahora] = useState(() => Date.now());
  const entrega = query.data;
  const calificada = tarea.mi_estado === "calificada";

  const existingCount = entrega
    ? entrega.archivos.filter((archivo) => !eliminar.has(archivo.id)).length
    : 0;
  const busy = saveMutation.isPending || deleteMutation.isPending;

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    const texto = (
      form.elements.namedItem("texto") as HTMLTextAreaElement
    ).value;

    if (!texto.trim() && existingCount + archivos.length === 0) {
      setError("La entrega debe incluir texto, al menos un archivo, o ambos.");
      return;
    }
    if (existingCount + archivos.length > MAX_FILES) {
      setError(`Puedes adjuntar como máximo ${MAX_FILES} archivos.`);
      return;
    }

    const invalidFile = archivos.find((archivo) => {
      const extension = archivo.name.split(".").pop()?.toLocaleLowerCase() ?? "";
      return archivo.size > MAX_FILE_SIZE || !FILE_EXTENSIONS.includes(extension);
    });
    if (invalidFile) {
      setError(`${invalidFile.name}: usa un tipo permitido y un tamaño máximo de 20 MB.`);
      return;
    }

    const formData = new FormData();
    formData.append("texto", texto);
    archivos.forEach((archivo) => formData.append("archivos[]", archivo));
    eliminar.forEach((id) => formData.append("eliminar_archivos[]", String(id)));

    try {
      await saveMutation.mutateAsync({
        formData,
        exists: entrega !== null,
      });
      setArchivos([]);
      setEliminar(new Set());
      form.reset();
    } catch (saveError) {
      setError(
        getCursoApiErrorMessages(
          saveError,
          "No se pudo guardar tu entrega.",
        ).join(" "),
      );
    }
  };

  const retirar = async () => {
    setError("");
    try {
      await deleteMutation.mutateAsync();
      setConfirmRetirar(false);
    } catch (deleteError) {
      setError(
        getCursoApiErrorMessages(
          deleteError,
          "No se pudo retirar tu entrega.",
        ).join(" "),
      );
    }
  };

  return (
    <section className="alumno-entrega-panel" aria-labelledby="alumno-entrega-title">
      <div className="alumno-entrega-heading">
        <span className="course-eyebrow">ENTREGA DE TAREA</span>
        <h2 id="alumno-entrega-title">Tu entrega</h2>
      </div>

      {query.isPending ? (
        <CursoStatusMessage tone="loading">Cargando tu entrega…</CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="error">
          {query.error instanceof Error ? query.error.message : "No se pudo cargar tu entrega."}
        </CursoStatusMessage>
      ) : (
        <form className="alumno-entrega-form" onSubmit={submit}>
          {entrega && (
            <section className="alumno-entrega-summary" aria-label="Resumen de tu entrega">
              <span className={`course-tareas-status ${entrega.estado}`}>
                {entrega.estado === "tardia"
                  ? "Entregado con retardo"
                  : "Entregado"}
              </span>
              <p>
                Enviada el {dateFormatter.format(new Date(entrega.entregada_en))}
              </p>
              {entrega.texto && <p>{entrega.texto}</p>}
              {entrega.archivos.length > 0 && (
                <ul>
                  {entrega.archivos.map((archivo) => (
                    <li key={archivo.id}>
                      <Paperclip aria-hidden="true" />
                      {archivo.nombre_original}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {calificada && (
            <p className="alumno-entrega-note" role="status">
              Tu entrega ya está calificada. No puedes modificarla ni retirarla.
            </p>
          )}
          {!calificada && new Date(tarea.fecha_limite).getTime() < ahora && (
            <p className="alumno-entrega-note" role="status">
              {tarea.acepta_tardias
                ? "La fecha límite pasó. Esta entrega se registrará como tardía."
                : "La fecha límite pasó y esta tarea no acepta entregas tardías."}
            </p>
          )}

          <label>
            Texto de la entrega
            <textarea
              rows={7}
              maxLength={100000}
              disabled={calificada}
              name="texto"
              key={entrega?.texto ?? ""}
              defaultValue={entrega?.texto ?? ""}
              onChange={() => setError("")}
              placeholder="Escribe tu respuesta o explicación."
            />
          </label>

          {entrega && entrega.archivos.length > 0 && (
            <fieldset className="alumno-entrega-files">
              <legend>Archivos actuales</legend>
              {entrega.archivos.map((archivo) => (
                <label key={archivo.id}>
                  <input
                    type="checkbox"
                    disabled={calificada}
                    checked={eliminar.has(archivo.id)}
                    onChange={(event) => {
                      setEliminar((current) => {
                        const next = new Set(current);
                        if (event.target.checked) next.add(archivo.id);
                        else next.delete(archivo.id);
                        return next;
                      });
                      setError("");
                    }}
                  />
                  <span>
                    {archivo.nombre_original}
                    <small>{formatSize(archivo.tamano)}</small>
                  </span>
                </label>
              ))}
              <small>Marca los archivos que quieres eliminar.</small>
            </fieldset>
          )}

          <label>
            Agregar archivos
            <input
              type="file"
              multiple
              disabled={calificada}
              accept={FILE_EXTENSIONS.map((extension) => `.${extension}`).join(",")}
              onChange={(event) => {
                setArchivos(Array.from(event.target.files ?? []));
                setError("");
              }}
            />
            <small>Máximo 5 archivos, cada uno de hasta 20 MB.</small>
          </label>

          {archivos.length > 0 && (
            <ul className="alumno-entrega-new-files">
              {archivos.map((archivo) => (
                <li key={`${archivo.name}-${archivo.lastModified}`}>
                  <Paperclip aria-hidden="true" />
                  {archivo.name} · {formatSize(archivo.size)}
                </li>
              ))}
            </ul>
          )}

          {error && <CursoStatusMessage tone="alert">{error}</CursoStatusMessage>}

          <div className="alumno-entrega-actions">
            {entrega && !calificada && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setConfirmRetirar(true)}
              >
                <Trash2 aria-hidden="true" /> Retirar entrega
              </Button>
            )}
            <div>
              {!calificada && (
                <Button type="submit" disabled={busy}>
                  <Save aria-hidden="true" />
                  {saveMutation.isPending
                    ? "Guardando..."
                    : entrega
                      ? "Guardar cambios"
                      : "Entregar tarea"}
                </Button>
              )}
            </div>
          </div>

          {confirmRetirar && (
            <div className="alumno-entrega-confirm" role="alert">
              <p>¿Deseas retirar tu entrega? La tarea volverá a estar pendiente.</p>
              <div>
                <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmRetirar(false)}>
                  Cancelar
                </Button>
                <Button type="button" disabled={busy} onClick={retirar}>
                  <Trash2 aria-hidden="true" /> Sí, retirar
                </Button>
              </div>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
