import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import "./CursoStatusMessage.css";

interface CursoStatusMessageProps {
  /** loading: aviso neutro; error: error de página; alert: error dentro de una sección o formulario. */
  tone: "loading" | "error" | "alert";
  children: ReactNode;
}

export function CursoStatusMessage({ tone, children }: CursoStatusMessageProps) {
  if (tone === "loading") {
    return <p className="course-empty" role="status">{children}</p>;
  }
  if (tone === "error") {
    return <p className="course-error" role="alert">{children}</p>;
  }
  return (
    <p className="course-sections-error" role="alert">
      <CircleAlert size={14} aria-hidden="true" /> {children}
    </p>
  );
}
