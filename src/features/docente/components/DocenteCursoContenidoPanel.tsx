import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteMaterialesPanel } from "@/features/docente/components/DocenteMaterialesPanel";
import { DocenteAsignarTareaDialog } from "@/features/docente/components/DocenteAsignarTareaDialog";
import { DocenteSeccionDeleteDialog } from "@/features/docente/components/DocenteSeccionDeleteDialog";
import { DocenteSeccionDialog } from "@/features/docente/components/DocenteSeccionDialog";
import { DocenteTareaDialog } from "@/features/docente/components/DocenteTareaDialog";
import { useDocenteSeccionReorder } from "@/features/docente/hooks/useDocenteSecciones";
import { CursoContenidoSection } from "@/features/shared/components/CursoContenidoSection";
import { CursoSeccionCard, CursoSeccionList } from "@/features/shared/components/CursoSeccionCard";
import { useCursoSecciones } from "@/features/shared/hooks/useCursoSecciones";
import { useTareaSeccionStore } from "@/features/shared/hooks/useTareaSeccionStore";
import { asignarTareaASeccion } from "@/features/shared/services/TareaSeccionStore";
import type { CursoSeccion } from "@/features/shared/types/Curso";

interface DocenteCursoContenidoPanelProps {
  cursoId: number;
}

type SeccionDialogState =
  | { kind: "form"; seccion: CursoSeccion | null }
  | { kind: "eliminar"; seccion: CursoSeccion }
  | null;

type TareaDialogState =
  | { kind: "create"; seccionId: string }
  | { kind: "assign"; seccionId: string }
  | null;

/** Gestión del contenido: solo el docente asignado al curso. */
export function DocenteCursoContenidoPanel({ cursoId }: DocenteCursoContenidoPanelProps) {
  const query = useCursoSecciones(cursoId);
  const reorderMutation = useDocenteSeccionReorder(cursoId);
  const [dialog, setDialog] = useState<SeccionDialogState>(null);
  const [tareaDialog, setTareaDialog] = useState<TareaDialogState>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const secciones = query.data ?? [];
  const tareaSecciones = useTareaSeccionStore(cursoId);
  const canDrag = !reorderMutation.isPending;

  const drop = (targetId: string) => {
    if (draggedId === null || draggedId === targetId) {
      setDraggedId(null);
      return;
    }
    const from = secciones.findIndex((item) => item.id === draggedId);
    const to = secciones.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0) return;
    const reordered = [...secciones];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    setDraggedId(null);
    reorderMutation.mutate(reordered);
  };

  const openCreate = () => setDialog({ kind: "form", seccion: null });

  return (
    <>
      <CursoContenidoSection
        description="Organiza el contenido del curso por unidades o temas."
        query={query}
        isEmpty={secciones.length === 0}
        emptyMessage="Aún no hay secciones en este curso."
        actions={(
          <Button type="button" onClick={openCreate}>
            <Plus aria-hidden="true" /> Nueva sección
          </Button>
        )}
        emptyActions={(
          <Button type="button" variant="outline" onClick={openCreate}>
            <Plus aria-hidden="true" /> Crear primera sección
          </Button>
        )}
      >
        <CursoSeccionList>
          {secciones.map((seccion) => (
            <CursoSeccionCard
              key={seccion.id}
              seccion={seccion}
              manageable
              isDragging={draggedId === seccion.id}
              draggable={canDrag}
              onDragStart={(event) => {
                setDraggedId(seccion.id);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragEnter={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); drop(seccion.id); }}
              onDragEnd={() => setDraggedId(null)}
              actions={(
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${seccion.titulo}`}
                    onClick={() => setDialog({ kind: "form", seccion })}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar ${seccion.titulo}`}
                    onClick={() => setDialog({ kind: "eliminar", seccion })}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </>
              )}
            >
              <DocenteMaterialesPanel
                cursoId={cursoId}
                seccion={seccion}
                secciones={secciones}
                tareaIds={tareaSecciones[seccion.id] ?? []}
                onCreateTask={() => setTareaDialog({ kind: "create", seccionId: seccion.id })}
                onAssignTask={() => setTareaDialog({ kind: "assign", seccionId: seccion.id })}
                onSavedTask={(tarea) =>
                  asignarTareaASeccion(cursoId, seccion.id, tarea.id)
                }
              />
            </CursoSeccionCard>
          ))}
        </CursoSeccionList>
      </CursoContenidoSection>

      {dialog?.kind === "form" && (
        <DocenteSeccionDialog cursoId={cursoId} seccion={dialog.seccion} onClose={() => setDialog(null)} />
      )}
      {dialog?.kind === "eliminar" && (
        <DocenteSeccionDeleteDialog cursoId={cursoId} seccion={dialog.seccion} onClose={() => setDialog(null)} />
      )}
      {tareaDialog?.kind === "create" && (
        <DocenteTareaDialog
          cursoId={cursoId}
          tarea={null}
          onClose={() => setTareaDialog(null)}
          onSaved={(tarea) =>
            asignarTareaASeccion(cursoId, tareaDialog.seccionId, tarea.id)
          }
        />
      )}
      {tareaDialog?.kind === "assign" && (
        <DocenteAsignarTareaDialog
          cursoId={cursoId}
          assignedTaskIds={tareaSecciones[tareaDialog.seccionId] ?? []}
          onAssign={(tareaId) =>
            asignarTareaASeccion(cursoId, tareaDialog.seccionId, tareaId)
          }
          onClose={() => setTareaDialog(null)}
        />
      )}
    </>
  );
}
