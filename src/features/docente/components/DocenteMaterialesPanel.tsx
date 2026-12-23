import { useState } from "react";
import { Eye, EyeOff, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteArchivoDialog } from "@/features/docente/components/DocenteArchivoDialog";
import { DocenteMaterialActions } from "@/features/docente/components/DocenteMaterialActions";
import { DocenteMaterialDeleteDialog } from "@/features/docente/components/DocenteMaterialDeleteDialog";
import { DocenteMaterialDialog } from "@/features/docente/components/DocenteMaterialDialog";
import { DocenteMaterialMoveDialog } from "@/features/docente/components/DocenteMaterialMoveDialog";
import { DocenteTareasEnSeccion } from "@/features/docente/components/DocenteTareasEnSeccion";
import { useDocenteMaterialEstado, useDocenteSeccionEstado } from "@/features/docente/hooks/useDocenteMateriales";
import { CursoMaterialesBlock } from "@/features/shared/components/CursoMaterialesBlock";
import { CursoMaterialItem } from "@/features/shared/components/CursoMaterialItem";
import { useCursoArchivoDownload } from "@/features/shared/hooks/useCursoArchivoDownload";
import type { CursoMaterial, CursoSeccion } from "@/features/shared/types/Curso";

interface DocenteMaterialesPanelProps {
  cursoId: number;
  seccion: CursoSeccion;
  secciones: CursoSeccion[];
  tareaIds: number[];
  onCreateTask: () => void;
  onAssignTask: () => void;
  onSavedTask: (tarea: import("@/features/shared/types/Tarea").Tarea) => void;
}

type MaterialDialogState =
  | { kind: "material"; material: CursoMaterial | null }
  | { kind: "archivo"; material: CursoMaterial | null }
  | { kind: "mover"; material: CursoMaterial }
  | { kind: "eliminar"; material: CursoMaterial }
  | null;

export function DocenteMaterialesPanel({
  cursoId,
  seccion,
  secciones,
  tareaIds,
  onCreateTask,
  onAssignTask,
  onSavedTask,
}: DocenteMaterialesPanelProps) {
  const [dialog, setDialog] = useState<MaterialDialogState>(null);
  const { toggle, busyId } = useDocenteMaterialEstado(cursoId);
  const { setEstado, busyEstado } = useDocenteSeccionEstado(cursoId);
  const { download, downloadingId } = useCursoArchivoDownload();
  const materiales = [...seccion.materiales].sort((a, b) => a.orden - b.orden);
  const hayPublicados = materiales.some((material) => material.estado === "publicado");
  const hayBorradores = materiales.some((material) => material.estado === "borrador");
  const closeDialog = () => setDialog(null);

  const headerActions = (
    <>
      {hayBorradores && (
        <Button
          type="button"
          variant="outline"
          disabled={busyEstado !== null}
          onClick={() => setEstado(seccion.id, "publicado")}
        >
          <Eye aria-hidden="true" /> {busyEstado === "publicado" ? "Publicando..." : "Publicar"}
        </Button>
      )}
      {hayPublicados && (
        <Button
          type="button"
          variant="outline"
          disabled={busyEstado !== null}
          onClick={() => setEstado(seccion.id, "borrador")}
        >
          <EyeOff aria-hidden="true" /> {busyEstado === "borrador" ? "Ocultando..." : "Ocultar"}
        </Button>
      )}
      <Button type="button" variant="outline" onClick={() => setDialog({ kind: "material", material: null })}>
        <Plus aria-hidden="true" /> Agregar material
      </Button>
      <Button type="button" variant="outline" onClick={() => setDialog({ kind: "archivo", material: null })}>
        <Upload aria-hidden="true" /> Subir archivo
      </Button>
      <Button type="button" variant="outline" onClick={onAssignTask}>
        <Plus aria-hidden="true" /> Asignar tarea
      </Button>
      <Button type="button" variant="outline" onClick={onCreateTask}>
        <Plus aria-hidden="true" /> Crear tarea
      </Button>
    </>
  );

  return (
    <>
      <CursoMaterialesBlock
        seccion={seccion}
        count={materiales.length}
        extraCount={tareaIds.length}
        actions={headerActions}
        extraChildren={
          <DocenteTareasEnSeccion
            cursoId={cursoId}
            seccionId={seccion.id}
            tareaIds={tareaIds}
            compact
            onCreate={onCreateTask}
            onAssign={onAssignTask}
            onSaved={onSavedTask}
          />
        }
      >
        {materiales.map((material) => (
          <CursoMaterialItem
            key={material.id}
            material={material}
            showEstado
            actions={(
              <DocenteMaterialActions
                material={material}
                estadoBusy={busyId === material.id}
                downloading={downloadingId === material.id}
                onToggleEstado={toggle}
                onEdit={(item) => setDialog({ kind: "material", material: item })}
                onDownload={download}
                onReplaceFile={(item) => setDialog({ kind: "archivo", material: item })}
                onMove={(item) => setDialog({ kind: "mover", material: item })}
                onDelete={(item) => setDialog({ kind: "eliminar", material: item })}
              />
            )}
          />
        ))}
      </CursoMaterialesBlock>

      {dialog?.kind === "material" && (
        <DocenteMaterialDialog cursoId={cursoId} seccionId={seccion.id} material={dialog.material} onClose={closeDialog} />
      )}
      {dialog?.kind === "archivo" && (
        <DocenteArchivoDialog cursoId={cursoId} seccionId={seccion.id} material={dialog.material} onClose={closeDialog} />
      )}
      {dialog?.kind === "mover" && (
        <DocenteMaterialMoveDialog cursoId={cursoId} material={dialog.material} secciones={secciones} onClose={closeDialog} />
      )}
      {dialog?.kind === "eliminar" && (
        <DocenteMaterialDeleteDialog cursoId={cursoId} material={dialog.material} onClose={closeDialog} />
      )}
    </>
  );
}
