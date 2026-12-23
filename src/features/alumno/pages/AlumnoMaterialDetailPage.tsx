import { ArrowLeft, ExternalLink, FileText } from "lucide-react";
import { Link, useParams } from "react-router";
import { CursoMaterialDownloadButton } from "@/features/shared/components/CursoMaterialDownloadButton";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { useCursoArchivoDownload } from "@/features/shared/hooks/useCursoArchivoDownload";
import { useCursoSecciones } from "@/features/shared/hooks/useCursoSecciones";
import { getEditorText, isHttpUrl } from "@/features/shared/utils/CursoTextUtils";
import "./AlumnoTareaDetailPage.css";

export function AlumnoMaterialDetailPage() {
  const { cursoId: cursoIdParam, materialId } = useParams();
  const cursoId = Number(cursoIdParam);
  const validCursoId = Number.isSafeInteger(cursoId) && cursoId > 0;
  const query = useCursoSecciones(validCursoId ? cursoId : 0, validCursoId);
  const { download, downloadingId } = useCursoArchivoDownload();
  const material = query.data
    ?.flatMap((seccion) => seccion.materiales)
    .find((item) => item.id === materialId);

  return (
    <CursoPageLayout variant="detail">
      <Link
        to={validCursoId ? `/alumno/cursos/${cursoId}?tab=contenido` : "/alumno"}
        className="course-back"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Volver al contenido
      </Link>

      {!validCursoId || !materialId ? (
        <CursoStatusMessage tone="error">
          El identificador del contenido no es válido.
        </CursoStatusMessage>
      ) : query.isPending ? (
        <CursoStatusMessage tone="loading">Cargando material…</CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="error">
          {query.error instanceof Error
            ? query.error.message
            : "No se pudo cargar el material."}
        </CursoStatusMessage>
      ) : !material ? (
        <CursoStatusMessage tone="error">No se encontró el material.</CursoStatusMessage>
      ) : (
        <>
          <CursoPageHeader
            eyebrow="MATERIAL DIDÁCTICO"
            title={material.titulo}
            description="Lectura y archivos de apoyo del contenido del curso."
          />
          <div className="alumno-tarea-detail-grid">
            <div className="alumno-tarea-detail-main">
              <section className="alumno-tarea-detail-section" aria-labelledby="material-content-title">
                <h2 id="material-content-title">
                  <FileText aria-hidden="true" /> Contenido completo
                </h2>
                {material.tipo === "texto" && material.contenido ? (
                  <p>{getEditorText(material.contenido)}</p>
                ) : material.tipo === "enlace" && material.url && isHttpUrl(material.url) ? (
                  <a href={material.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink aria-hidden="true" /> Abrir enlace
                  </a>
                ) : material.tipo === "archivo" ? (
                  <div className="alumno-material-file">
                    <p>{material.nombre_original ?? "Archivo adjunto"}</p>
                    <CursoMaterialDownloadButton
                      material={material}
                      downloading={downloadingId === material.id}
                      onDownload={download}
                    />
                  </div>
                ) : (
                  <p className="alumno-tarea-detail-empty">
                    Este material no tiene contenido.
                  </p>
                )}
              </section>
            </div>
            <aside className="alumno-tarea-detail-side">
              <p>
                Tipo: <strong>{material.tipo}</strong>
              </p>
              {material.tipo === "archivo" && (
                <p>
                  Archivo: <strong>{material.nombre_original ?? "No disponible"}</strong>
                </p>
              )}
            </aside>
          </div>
        </>
      )}
    </CursoPageLayout>
  );
}
