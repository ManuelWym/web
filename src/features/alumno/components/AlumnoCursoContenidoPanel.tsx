import { CursoContenidoSection } from "@/features/shared/components/CursoContenidoSection";
import { CursoMaterialDownloadButton } from "@/features/shared/components/CursoMaterialDownloadButton";
import { CursoMaterialesBlock } from "@/features/shared/components/CursoMaterialesBlock";
import { CursoMaterialItem } from "@/features/shared/components/CursoMaterialItem";
import { CursoSeccionCard, CursoSeccionList } from "@/features/shared/components/CursoSeccionCard";
import { useCursoArchivoDownload } from "@/features/shared/hooks/useCursoArchivoDownload";
import { useCursoSecciones } from "@/features/shared/hooks/useCursoSecciones";

interface AlumnoCursoContenidoPanelProps {
  cursoId: number;
}

/** El alumno solo ve las secciones con materiales publicados y puede descargar archivos. */
export function AlumnoCursoContenidoPanel({ cursoId }: AlumnoCursoContenidoPanelProps) {
  const query = useCursoSecciones(cursoId);
  const { download, downloadingId } = useCursoArchivoDownload();
  const secciones = (query.data ?? [])
    .map((seccion) => ({
      ...seccion,
      materiales: seccion.materiales
        .filter((material) => material.estado === "publicado")
        .sort((a, b) => a.orden - b.orden),
    }))
    .filter((seccion) => seccion.materiales.length > 0);

  return (
    <CursoContenidoSection
      description="Consulta los materiales publicados."
      query={query}
      isEmpty={secciones.length === 0}
      emptyMessage="Aún no hay materiales publicados en este curso."
    >
      <CursoSeccionList>
        {secciones.map((seccion) => (
          <CursoSeccionCard key={seccion.id} seccion={seccion}>
            <CursoMaterialesBlock seccion={seccion} count={seccion.materiales.length}>
              {seccion.materiales.map((material) => (
                <CursoMaterialItem
                  key={material.id}
                  material={material}
                  actions={material.tipo === "archivo" && (
                    <CursoMaterialDownloadButton
                      material={material}
                      downloading={downloadingId === material.id}
                      onDownload={download}
                    />
                  )}
                />
              ))}
            </CursoMaterialesBlock>
          </CursoSeccionCard>
        ))}
      </CursoSeccionList>
    </CursoContenidoSection>
  );
}
