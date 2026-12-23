import { CursoContenidoSection } from "@/features/shared/components/CursoContenidoSection";
import { CursoMaterialDownloadButton } from "@/features/shared/components/CursoMaterialDownloadButton";
import { AlumnoTareasEnSeccion } from "@/features/alumno/components/AlumnoTareasEnSeccion";
import { CursoMaterialesBlock } from "@/features/shared/components/CursoMaterialesBlock";
import { CursoMaterialItem } from "@/features/shared/components/CursoMaterialItem";
import { CursoSeccionCard, CursoSeccionList } from "@/features/shared/components/CursoSeccionCard";
import { useCursoArchivoDownload } from "@/features/shared/hooks/useCursoArchivoDownload";
import { useCursoSecciones } from "@/features/shared/hooks/useCursoSecciones";
import { useCursoTareas } from "@/features/shared/hooks/useCursoTareas";
import { useTareaSeccionStore } from "@/features/shared/hooks/useTareaSeccionStore";

interface AlumnoCursoContenidoPanelProps {
  cursoId: number;
}

/** El alumno consulta materiales publicados y tareas asociadas visualmente a las unidades. */
export function AlumnoCursoContenidoPanel({ cursoId }: AlumnoCursoContenidoPanelProps) {
  const query = useCursoSecciones(cursoId);
  const tareasQuery = useCursoTareas(cursoId, "", "alumno");
  const tareaSecciones = useTareaSeccionStore(cursoId);
  const { download, downloadingId } = useCursoArchivoDownload();
  const secciones = (query.data ?? [])
    .map((seccion) => ({
      ...seccion,
      materiales: seccion.materiales
        .filter((material) => material.estado === "publicado")
        .sort((a, b) => a.orden - b.orden),
    }))
    .filter((seccion) =>
      seccion.materiales.length > 0 ||
      (tareaSecciones[seccion.id]?.length ?? 0) > 0,
    );
  const tareas = tareasQuery.data ?? [];

  return (
    <CursoContenidoSection
      description="Consulta los materiales publicados y las tareas de cada unidad."
      query={query}
      isEmpty={secciones.length === 0}
      emptyMessage="Aún no hay contenido publicado en este curso."
    >
      <CursoSeccionList>
        {secciones.map((seccion) => (
          <CursoSeccionCard key={seccion.id} seccion={seccion}>
            <CursoMaterialesBlock
              seccion={seccion}
              count={seccion.materiales.length}
              extraCount={
                tareas.filter((tarea) =>
                  (tareaSecciones[seccion.id] ?? []).includes(tarea.id),
                ).length
              }
              extraChildren={
                <AlumnoTareasEnSeccion
                  compact
                  tareas={tareas.filter((tarea) =>
                    (tareaSecciones[seccion.id] ?? []).includes(tarea.id),
                  )}
                />
              }
            >
              {seccion.materiales.map((material) => (
                <CursoMaterialItem
                  key={material.id}
                  material={material}
                  detailHref={`/alumno/cursos/${cursoId}/materiales/${material.id}`}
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
