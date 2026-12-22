import { useState } from "react";
import { DocenteRubroCopyDialog } from "@/features/docente/components/DocenteRubroCopyDialog";
import { DocenteRubroDeleteDialog } from "@/features/docente/components/DocenteRubroDeleteDialog";
import { DocenteRubroDialog } from "@/features/docente/components/DocenteRubroDialog";
import { CursoRubrosView } from "@/features/shared/components/CursoRubrosView";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoRubros } from "@/features/shared/hooks/useCursoRubros";
import type { Rubro } from "@/features/shared/types/Rubro";

interface DocenteRubrosPanelProps {
  cursoId: number;
}

type RubroDialogState =
  | { kind: "form"; rubro: Rubro | null }
  | { kind: "delete"; rubro: Rubro }
  | { kind: "copy" }
  | null;

export function DocenteRubrosPanel({ cursoId }: DocenteRubrosPanelProps) {
  const query = useCursoRubros(cursoId);
  const [dialog, setDialog] = useState<RubroDialogState>(null);
  const closeDialog = () => setDialog(null);

  if (query.isPending) {
    return <CursoStatusMessage tone="loading">Cargando rubros de evaluación…</CursoStatusMessage>;
  }
  if (query.error) {
    return (
      <CursoStatusMessage tone="error">
        {query.error instanceof Error ? query.error.message : "No se pudieron cargar los rubros."}
      </CursoStatusMessage>
    );
  }
  if (!query.data) return null;

  const findRubro = (rubroId: number) =>
    query.data.rubros.find((rubro) => rubro.id === rubroId);

  return (
    <>
      <CursoRubrosView
        data={query.data}
        manage
        onAdd={() => setDialog({ kind: "form", rubro: null })}
        onCopy={() => setDialog({ kind: "copy" })}
        onEdit={(rubroId) => {
          const rubro = findRubro(rubroId);
          if (rubro) setDialog({ kind: "form", rubro });
        }}
        onDelete={(rubroId) => {
          const rubro = findRubro(rubroId);
          if (rubro) setDialog({ kind: "delete", rubro });
        }}
      />

      {dialog?.kind === "form" && (
        <DocenteRubroDialog
          cursoId={cursoId}
          rubro={dialog.rubro}
          rubros={query.data.rubros}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "delete" && (
        <DocenteRubroDeleteDialog
          cursoId={cursoId}
          rubro={dialog.rubro}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "copy" && (
        <DocenteRubroCopyDialog cursoId={cursoId} onClose={closeDialog} />
      )}
    </>
  );
}
