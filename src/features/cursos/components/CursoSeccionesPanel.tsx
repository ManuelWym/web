import { useEffect, useRef, useState, type DragEvent, type SubmitEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, GripVertical, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CursoMaterialesPanel } from "@/features/cursos/components/CursoMaterialesPanel";
import {
  CursoSeccionConMaterialesError,
  createCursoSeccion,
  deleteCursoSeccion,
  listCursoSecciones,
  reorderCursoSecciones,
  updateCursoSeccion,
} from "@/features/cursos/services/CursoService";
import type { CursoSeccion, CursoSeccionPayload } from "@/features/cursos/types/Curso";

interface Props {
  cursoId: number;
  manage?: boolean;
  soloPublicados?: boolean;
}

interface SeccionDialogProps {
  cursoId: number;
  seccion: CursoSeccion | null;
  onClose: () => void;
  onSaved: (seccion: CursoSeccion) => void;
}

function SeccionDialog({ cursoId, seccion, onClose, onSaved }: SeccionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [titulo, setTitulo] = useState(seccion?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(seccion?.descripcion ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tituloLimpio = titulo.trim();
    if (!tituloLimpio) {
      setError("El título de la sección es obligatorio.");
      return;
    }
    if (tituloLimpio.length > 150) {
      setError("El título no puede tener más de 150 caracteres.");
      return;
    }

    const payload: CursoSeccionPayload = {
      titulo: tituloLimpio,
      descripcion: descripcion.trim() || null,
    };
    setSaving(true);
    setError("");
    try {
      const saved = seccion
        ? await updateCursoSeccion(seccion.id, payload)
        : await createCursoSeccion(cursoId, payload);
      onSaved(saved);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la sección.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="course-sections-dialog" onClose={onClose} aria-labelledby="course-section-dialog-title">
      <header className="course-sections-dialog-header">
        <div>
          <h2 id="course-section-dialog-title">{seccion ? "Editar sección" : "Nueva sección"}</h2>
          <p>{seccion ? "Actualiza el contenido de esta unidad." : "Organiza una unidad o tema al final del curso."}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Cerrar formulario" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      </header>
      <form className="course-sections-form" onSubmit={submit}>
        <label>
          Título <span aria-hidden="true">*</span>
          <input
            required
            maxLength={150}
            value={titulo}
            onChange={(event) => { setTitulo(event.target.value); setError(""); }}
            placeholder="Ej. Unidad 1: Introducción"
          />
          <small>{titulo.length}/150 caracteres</small>
        </label>
        <label>
          Descripción
          <textarea
            rows={4}
            value={descripcion}
            onChange={(event) => { setDescripcion(event.target.value); setError(""); }}
            placeholder="Describe brevemente esta sección (opcional)"
          />
        </label>
        {error && (
          <p className="course-sections-error" role="alert">
            <CircleAlert size={14} aria-hidden="true" /> {error}
          </p>
        )}
        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>
            <Save aria-hidden="true" /> {saving ? "Guardando..." : "Guardar sección"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export function CursoSeccionesPanel({
  cursoId,
  manage = true,
  soloPublicados = false,
}: Props) {
  const queryClient = useQueryClient();
  const [dialogSeccion, setDialogSeccion] = useState<CursoSeccion | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CursoSeccion | null>(null);
  const [deleteMaterialsCount, setDeleteMaterialsCount] = useState<number | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const query = useQuery({
    queryKey: ["curso", cursoId, "secciones"],
    queryFn: () => listCursoSecciones(cursoId),
  });

  const secciones = (query.data ?? [])
    .map((seccion) => soloPublicados
      ? {
          ...seccion,
          materiales: seccion.materiales.filter((material) => material.estado === "publicado"),
        }
      : seccion)
    .filter((seccion) => !soloPublicados || seccion.materiales.length > 0);

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (deleteTarget && dialog && !dialog.open) dialog.showModal();
  }, [deleteTarget]);

  const closeDelete = () => {
    setDeleteTarget(null);
    setDeleteMaterialsCount(null);
  };

  const saved = (_seccion: CursoSeccion) => {
    queryClient.invalidateQueries({ queryKey: ["curso", cursoId, "secciones"] });
    setDialogOpen(false);
    setDialogSeccion(null);
    setActionError("");
    setNotice(dialogSeccion ? "Sección actualizada." : "Sección agregada al final.");
  };

  const drop = async (targetId: string) => {
    if (draggedId === null || draggedId === targetId) {
      setDraggedId(null);
      return;
    }
    const previous = secciones;
    const from = previous.findIndex((item) => item.id === draggedId);
    const to = previous.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0) return;
    const reordered = [...previous];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    queryClient.setQueryData<CursoSeccion[]>(
      ["curso", cursoId, "secciones"],
      reordered.map((item, index) => ({ ...item, orden: index + 1 })),
    );
    setDraggedId(null);
    setSavingOrder(true);
    setActionError("");
    try {
      await reorderCursoSecciones(cursoId, reordered.map((item) => item.id));
      setNotice("Orden actualizado.");
      queryClient.invalidateQueries({ queryKey: ["curso", cursoId, "secciones"] });
    } catch (error) {
      queryClient.setQueryData(["curso", cursoId, "secciones"], previous);
      setActionError(error instanceof Error ? error.message : "No se pudo guardar el nuevo orden.");
    } finally {
      setSavingOrder(false);
    }
  };

  const remove = async (confirmarConMateriales = false) => {
    if (!deleteTarget) return;
    setSavingOrder(true);
    setActionError("");
    try {
      await deleteCursoSeccion(deleteTarget.id, confirmarConMateriales);
      setDeleteTarget(null);
      setDeleteMaterialsCount(null);
      setNotice("Sección eliminada.");
      queryClient.invalidateQueries({ queryKey: ["curso", cursoId, "secciones"] });
    } catch (error) {
      if (error instanceof CursoSeccionConMaterialesError && !confirmarConMateriales) {
        setDeleteMaterialsCount(error.cantidad);
        return;
      }
      setActionError(error instanceof Error ? error.message : "No se pudo eliminar la sección.");
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <section className="course-sections" aria-labelledby="course-sections-title">
      {manage ? (
        <div className="course-sections-heading">
          <div>
            <span className="course-eyebrow">CONTENIDO DEL CURSO</span>
            <h2 id="course-sections-title">Contenido de la materia</h2>
            <p>Organiza el contenido del curso por unidades o temas.</p>
          </div>
          <Button type="button" onClick={() => { setDialogSeccion(null); setDialogOpen(true); }}>
            <Plus aria-hidden="true" /> Nueva sección
          </Button>
        </div>
      ) : (
        <div className="course-sections-heading">
          <div>
            <span className="course-eyebrow">CONTENIDO DEL CURSO</span>
            <h2 id="course-sections-title">Contenido de la materia</h2>
            <p>{soloPublicados ? "Consulta los materiales publicados." : "Consulta las secciones y sus materiales."}</p>
          </div>
        </div>
      )}

      {notice && <p className="course-sections-notice" role="status">{notice}</p>}
      {actionError && <p className="course-sections-error" role="alert"><CircleAlert size={14} aria-hidden="true" /> {actionError}</p>}

      {query.isPending ? (
        <p className="course-empty" role="status">Cargando secciones…</p>
      ) : query.error ? (
        <p className="course-sections-error" role="alert">
          <CircleAlert size={14} aria-hidden="true" /> {query.error instanceof Error ? query.error.message : "No se pudieron cargar las secciones."}
        </p>
      ) : secciones.length === 0 ? (
        <div className="course-sections-empty">
          <p>{soloPublicados ? "Aún no hay materiales publicados en este curso." : "Aún no hay secciones en este curso."}</p>
          {manage && (
            <Button type="button" variant="outline" onClick={() => { setDialogSeccion(null); setDialogOpen(true); }}>
              <Plus aria-hidden="true" /> Crear primera sección
            </Button>
          )}
        </div>
      ) : (
        <ol className="course-sections-list" aria-label="Lista de secciones">
          {secciones.map((seccion) => (
            <li
              key={seccion.id}
              draggable={manage && !savingOrder}
              onDragStart={(event: DragEvent<HTMLLIElement>) => {
                if (!manage) return;
                setDraggedId(seccion.id);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => { if (manage) event.preventDefault(); }}
              onDragEnter={(event) => { if (manage) event.preventDefault(); }}
              onDrop={(event) => { if (!manage) return; event.preventDefault(); void drop(seccion.id); }}
              onDragEnd={() => { if (manage) setDraggedId(null); }}
              className={`${draggedId === seccion.id ? "is-dragging" : ""}${manage ? " is-manageable" : ""}`}
            >
              {manage && <GripVertical className="course-section-grip" aria-label="Arrastrar sección" />}
              <div className="course-section-number">{seccion.orden}</div>
              <div className="course-section-content">
                <strong>{seccion.titulo}</strong>
                {seccion.descripcion && <p>{seccion.descripcion}</p>}
              </div>
              {manage && (
                <div className="course-section-actions">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${seccion.titulo}`}
                    onClick={() => { setDialogSeccion(seccion); setDialogOpen(true); }}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar ${seccion.titulo}`}
                    onClick={() => setDeleteTarget(seccion)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )}
              <div className="course-section-materials">
                <CursoMaterialesPanel
                  cursoId={cursoId}
                  seccion={seccion}
                  secciones={secciones}
                  manage={manage}
                  soloPublicados={soloPublicados}
                />
              </div>
            </li>
          ))}
        </ol>
      )}

      {dialogOpen && (
        <SeccionDialog
          cursoId={cursoId}
          seccion={dialogSeccion}
          onClose={() => { setDialogOpen(false); setDialogSeccion(null); }}
          onSaved={saved}
        />
      )}

      {deleteTarget && (
        <dialog
          ref={deleteDialogRef}
          className="course-sections-dialog course-sections-confirm"
          aria-labelledby="course-section-delete-title"
          onCancel={(event) => { if (savingOrder) event.preventDefault(); }}
          onClose={closeDelete}
        >
          <header className="course-sections-dialog-header">
            <div>
              <h2 id="course-section-delete-title">Eliminar sección</h2>
              <p>Esta acción no se puede deshacer.</p>
            </div>
          </header>
          <p>¿Deseas eliminar <strong>{deleteTarget.titulo}</strong>?</p>
          {deleteMaterialsCount !== null && (
            <p role="alert">
              Esta sección contiene {deleteMaterialsCount} materiales. Si continúas, también se eliminarán esos materiales y sus archivos.
            </p>
          )}
          <div className="course-sections-form-actions">
            <Button type="button" variant="outline" disabled={savingOrder} onClick={() => deleteDialogRef.current?.close()}>Cancelar</Button>
            <Button type="button" disabled={savingOrder} onClick={() => void remove(deleteMaterialsCount !== null)} className="course-sections-delete">
              <Trash2 aria-hidden="true" /> {savingOrder ? "Eliminando..." : deleteMaterialsCount !== null ? "Eliminar sección y materiales" : "Eliminar"}
            </Button>
          </div>
        </dialog>
      )}
    </section>
  );
}
