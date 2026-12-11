import { CursoContenidoSection } from "@/features/shared/components/CursoContenidoSection";
import { CursoMaterialDownloadButton } from "@/features/shared/components/CursoMaterialDownloadButton";
import { CursoMaterialesBlock } from "@/features/shared/components/CursoMaterialesBlock";
import { CursoMaterialItem } from "@/features/shared/components/CursoMaterialItem";
import { CursoSeccionCard, CursoSeccionList } from "@/features/shared/components/CursoSeccionCard";
import { useCursoArchivoDownload } from "@/features/shared/hooks/useCursoArchivoDownload";
import { useCursoSecciones } from "@/features/shared/hooks/useCursoSecciones";

interface AdminCursoContenidoPanelProps {
  cursoId: number;
}

/** El admin consulta todas las secciones y materiales (incluidos borradores) sin modificarlos. */
export function AdminCursoContenidoPanel({ cursoId }: AdminCursoContenidoPanelProps) {
  const query = useCursoSecciones(cursoId);
  const { download, downloadingId } = useCursoArchivoDownload();
  const secciones = query.data ?? [];

  return (
    <CursoContenidoSection
      description="Consulta las secciones y sus materiales."
      query={query}
      isEmpty={secciones.length === 0}
      emptyMessage="Aún no hay secciones en este curso."
    >
      <CursoSeccionList>
        {secciones.map((seccion) => {
          const materiales = [...seccion.materiales].sort((a, b) => a.orden - b.orden);
          return (
            <CursoSeccionCard key={seccion.id} seccion={seccion}>
              <CursoMaterialesBlock seccion={seccion} count={materiales.length}>
                {materiales.map((material) => (
                  <CursoMaterialItem
                    key={material.id}
                    material={material}
                    showEstado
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
          );
        })}
      </CursoSeccionList>
    </CursoContenidoSection>
  );
}
