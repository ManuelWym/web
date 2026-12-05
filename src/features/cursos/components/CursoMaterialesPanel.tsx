import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDownUp, ChevronDown, CircleAlert, ExternalLink, FileText, Link as LinkIcon, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createCursoMaterial,
  deleteCursoMaterial,
  moveCursoMaterial,
  updateCursoMaterial,
} from "@/features/cursos/services/CursoService";
import type {
  CursoMaterial,
  CursoMaterialNuevoPayload,
  CursoMaterialPayload,
  CursoSeccion,
} from "@/features/cursos/types/Curso";

interface Props {
  cursoId: number;
  seccion: CursoSeccion;
  secciones: CursoSeccion[];
}

interface MaterialDialogProps {
  seccionId: string;
  material: CursoMaterial | null;
  onClose: () => void;
  onSaved: (material: CursoMaterial, created: boolean) => void;
}

interface MoveDialogProps {
  material: CursoMaterial;
  secciones: CursoSeccion[];
  onClose: () => void;
  onMoved: () => void;
}

function getEditorText(html: string): string {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  parsed.body.querySelectorAll("br").forEach((element) => element.replaceWith("\n"));
  parsed.body.querySelectorAll("p, div, li").forEach((element) => element.append("\n"));
  return parsed.body.textContent?.replace(/\n{3,}/g, "\n\n").trim() ?? "";
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function MaterialDialog({ seccionId, material, onClose, onSaved }: MaterialDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tipo, setTipo] = useState<"texto" | "enlace">(
    material?.tipo === "enlace" ? "enlace" : "texto",
  );
  const [titulo, setTitulo] = useState(material?.titulo ?? "");
  const [contenido, setContenido] = useState(
    material?.tipo === "texto" ? getEditorText(material.contenido ?? "") : "",
  );
  const [url, setUrl] = useState(material?.url ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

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

    const payload: CursoMaterialPayload = tipo === "texto"
      ? { titulo: title, contenido: text }
      : { titulo: title, url: address };
    const createPayload: CursoMaterialNuevoPayload = tipo === "texto"
      ? { tipo, ...payload, contenido: text }
      : { tipo, ...payload, url: address };
    setSaving(true);
    setError("");
    try {
      const saved = material
        ? await updateCursoMaterial(material.id, payload)
        : await createCursoMaterial(seccionId, createPayload);
      onSaved(saved, material === null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar el material.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="course-sections-dialog"
      onClose={onClose}
      aria-labelledby="course-material-dialog-title"
    >
      <header className="course-sections-dialog-header">
        <div>
          <h2 id="course-material-dialog-title">{material ? "Editar material" : "Agregar material"}</h2>
          <p>{material ? "Actualiza el contenido del material." : "El material se guardará como borrador."}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Cerrar formulario" onClick={() => dialogRef.current?.close()}>
          <X aria-hidden="true" />
        </Button>
      </header>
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
        {error && (
          <p className="course-sections-error" role="alert">
            <CircleAlert size={14} aria-hidden="true" /> {error}
          </p>
        )}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={() => dialogRef.current?.close()}>Cancelar</Button>
          <Button type="submit" disabled={saving}>
            <Save aria-hidden="true" /> {saving ? "Guardando..." : "Guardar material"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

function MoveDialog({ material, secciones, onClose, onMoved }: MoveDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [seccionId, setSeccionId] = useState(material.seccion_id);
  const [orden, setOrden] = useState(material.orden);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const destino = secciones.find((seccion) => seccion.id === seccionId);
  const maxOrden = destino
    ? destino.materiales.length + (destino.id === material.seccion_id ? 0 : 1)
    : 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await moveCursoMaterial(material.id, seccionId, orden);
      onMoved();
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "No se pudo mover el material.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="course-sections-dialog"
      onClose={onClose}
      aria-labelledby="course-material-move-title"
    >
      <header className="course-sections-dialog-header">
        <div>
          <h2 id="course-material-move-title">Mover o reordenar material</h2>
          <p>Elige la sección y la posición del material.</p>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Cerrar formulario" onClick={() => dialogRef.current?.close()}>
          <X aria-hidden="true" />
        </Button>
      </header>
      <form className="course-sections-form" onSubmit={submit}>
        <label>
          Sección de destino
          <select
            value={seccionId}
            onChange={(event) => {
              const nextId = event.target.value;
              const nextSection = secciones.find((seccion) => seccion.id === nextId);
              setSeccionId(nextId);
              setOrden(nextId === material.seccion_id ? material.orden : (nextSection?.materiales.length ?? 0) + 1);
            }}
          >
            {secciones.map((seccion) => (
              <option key={seccion.id} value={seccion.id}>{seccion.titulo}</option>
            ))}
          </select>
        </label>
        <label>
          Posición
          <input
            type="number"
            min={1}
            max={maxOrden}
            required
            value={orden}
            onChange={(event) => setOrden(Number(event.target.value))}
          />
          <small>1 es la primera posición; máximo {maxOrden}.</small>
        </label>
        {error && <p className="course-sections-error" role="alert">{error}</p>}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={() => dialogRef.current?.close()}>Cancelar</Button>
          <Button type="submit" disabled={saving || secciones.length === 0}>
            <ArrowDownUp aria-hidden="true" /> {saving ? "Moviendo..." : "Guardar posición"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export function CursoMaterialesPanel({ cursoId, seccion, secciones }: Props) {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<CursoMaterial | null>(null);
  const [movingMaterial, setMovingMaterial] = useState<CursoMaterial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CursoMaterial | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const materiales = [...seccion.materiales].sort((a, b) => a.orden - b.orden);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["curso", cursoId, "secciones"] });
  };

  const saved = (_material: CursoMaterial, created: boolean) => {
    setFormOpen(false);
    setEditingMaterial(null);
    setError("");
    setNotice(created ? "Material creado como borrador." : "Material actualizado.");
    refresh();
  };

  const moved = () => {
    setMovingMaterial(null);
    setNotice("Posición del material actualizada.");
    setError("");
    refresh();
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    setError("");
    try {
      await deleteCursoMaterial(deleteTarget.id);
      setDeleteTarget(null);
      setNotice("Material eliminado.");
      refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "No se pudo eliminar el material.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="course-materials">
      <div className="course-materials-heading">
        <h3>
          <button
            type="button"
            className="course-materials-toggle"
            aria-expanded={!isCollapsed}
            aria-controls={`course-material-content-${seccion.id}`}
            aria-label={`${isCollapsed ? "Desplegar" : "Plegar"} materiales de ${seccion.titulo}`}
            onClick={() => setIsCollapsed((collapsed) => !collapsed)}
          >
            <ChevronDown className="course-materials-chevron" aria-hidden="true" />
            <span>Materiales de la sección</span>
            <span className="course-material-count">{materiales.length}</span>
          </button>
        </h3>
        <Button
          type="button"
          variant="outline"
          onClick={() => { setEditingMaterial(null); setFormOpen(true); }}
        >
          <Plus aria-hidden="true" /> Agregar material
        </Button>
      </div>

      {notice && <p className="course-sections-notice" role="status">{notice}</p>}
      {error && <p className="course-sections-error" role="alert">{error}</p>}

      <div
        id={`course-material-content-${seccion.id}`}
        className={isCollapsed ? "course-material-content is-collapsed" : "course-material-content"}
      >
        {materiales.length === 0 ? (
          <p className="course-materials-empty">Esta sección aún no tiene materiales.</p>
        ) : (
          <ol className="course-material-list" aria-label={`Materiales de ${seccion.titulo}`}>
            {materiales.map((material) => (
              <li className="course-material-item" key={material.id}>
                <div className="course-material-icon" aria-hidden="true">
                  {material.tipo === "enlace" ? <LinkIcon /> : <FileText />}
                </div>
                <div className="course-material-details">
                  <div className="course-material-title">
                    <strong>{material.titulo}</strong>
                    <span className={`course-material-status ${material.estado}`}>{material.estado}</span>
                  </div>
                  {material.tipo === "texto" && material.contenido && (
                    <p className="course-material-text">{getEditorText(material.contenido)}</p>
                  )}
                  {material.tipo === "enlace" && material.url && isHttpUrl(material.url) && (
                    <a href={material.url} target="_blank" rel="noopener noreferrer">
                      <span>{material.url}</span> <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                  {material.tipo === "archivo" && (
                    <small>Archivo: {material.nombre_original ?? "nombre no disponible"}</small>
                  )}
                </div>
                <div className="course-material-actions">
                  {material.tipo !== "archivo" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${material.titulo}`}
                      onClick={() => { setEditingMaterial(material); setFormOpen(true); }}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Mover o reordenar ${material.titulo}`}
                    onClick={() => setMovingMaterial(material)}
                  >
                    <ArrowDownUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar ${material.titulo}`}
                    onClick={() => setDeleteTarget(material)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {formOpen && (
        <MaterialDialog
          seccionId={seccion.id}
          material={editingMaterial}
          onClose={() => { setFormOpen(false); setEditingMaterial(null); }}
          onSaved={saved}
        />
      )}
      {movingMaterial && (
        <MoveDialog
          material={movingMaterial}
          secciones={secciones}
          onClose={() => setMovingMaterial(null)}
          onMoved={moved}
        />
      )}
      {deleteTarget && (
        <dialog open className="course-sections-dialog course-sections-confirm" aria-labelledby="course-material-delete-title">
          <header className="course-sections-dialog-header">
            <div>
              <h2 id="course-material-delete-title">Eliminar material</h2>
              <p>Esta acción no se puede deshacer.</p>
            </div>
          </header>
          <p>¿Deseas eliminar <strong>{deleteTarget.titulo}</strong>?{deleteTarget.tipo === "archivo" ? " También se eliminará el archivo asociado." : ""}</p>
          <div className="course-sections-form-actions">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button type="button" className="course-sections-delete" disabled={busy} onClick={() => void remove()}>
              <Trash2 aria-hidden="true" /> {busy ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </dialog>
      )}
    </div>
  );
}
