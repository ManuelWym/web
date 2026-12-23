import type { ReactNode } from "react";
import { ExternalLink, FileText, Link as LinkIcon } from "lucide-react";
import { Link } from "react-router";
import type { CursoMaterial } from "@/features/shared/types/Curso";
import { getEditorText, isHttpUrl } from "@/features/shared/utils/CursoTextUtils";
import "./CursoMaterialItem.css";

interface CursoMaterialItemProps {
  material: CursoMaterial;
  /** Muestra la etiqueta de borrador o publicado. */
  showEstado?: boolean;
  actions?: ReactNode;
  detailHref?: string;
}

export function CursoMaterialItem({
  material,
  showEstado = false,
  actions,
  detailHref,
}: CursoMaterialItemProps) {
  return (
    <li className="course-material-item">
      <div className="course-material-icon" aria-hidden="true">
        {material.tipo === "enlace" ? <LinkIcon /> : <FileText />}
      </div>
      <div className="course-material-details">
        <div className="course-material-title">
          {detailHref ? (
            <Link to={detailHref}><strong>{material.titulo}</strong></Link>
          ) : (
            <strong>{material.titulo}</strong>
          )}
          {showEstado && (
            <span className={`course-material-status ${material.estado}`}>{material.estado}</span>
          )}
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
          <small className="course-material-original-name">
            Archivo: {material.nombre_original ?? "nombre no disponible"}
          </small>
        )}
      </div>
      <div className="course-material-actions">{actions}</div>
    </li>
  );
}
