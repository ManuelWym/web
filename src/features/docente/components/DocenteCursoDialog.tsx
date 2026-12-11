import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import "./DocenteCursoDialog.css";

interface DocenteCursoDialogProps {
  titleId: string;
  title: string;
  description: string;
  onClose: () => void;
  /** Diálogo de confirmación: sin botón de cerrar y con estilos de confirmación. */
  confirm?: boolean;
  /** Evita cerrar con Escape mientras hay una operación en curso. */
  busy?: boolean;
  children: ReactNode;
}

export function DocenteCursoDialog({
  titleId,
  title,
  description,
  onClose,
  confirm = false,
  busy = false,
  children,
}: DocenteCursoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={confirm ? "course-sections-dialog course-sections-confirm" : "course-sections-dialog"}
      aria-labelledby={titleId}
      onCancel={(event) => { if (busy) event.preventDefault(); }}
      onClose={onClose}
    >
      <header className="course-sections-dialog-header">
        <div>
          <h2 id={titleId}>{title}</h2>
          <p>{description}</p>
        </div>
        {!confirm && (
          <Button type="button" variant="ghost" size="icon" aria-label="Cerrar formulario" onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        )}
      </header>
      {children}
    </dialog>
  );
}
