import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Link, useParams } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { DocenteCalificarEntregaForm } from "@/features/docente/components/DocenteCalificarEntregaForm";
import { useDocenteEntrega } from "@/features/docente/hooks/useDocenteEntrega";
import { useDocenteTareaEntregas } from "@/features/docente/hooks/useDocenteTareaEntregas";
import { downloadDocenteEntregaArchivo } from "@/features/docente/services/DocenteEntregaService";
import { CursoPageHeader } from "@/features/shared/components/CursoPageHeader";
import { CursoPageLayout } from "@/features/shared/components/CursoPageLayout";
import { CursoStatusMessage } from "@/features/shared/components/CursoStatusMessage";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";
import "./DocenteEntregaDetailPage.css";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeStyle: "short",
});

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No disponible" : dateFormatter.format(date);
}

function saveBlob(file: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export function DocenteEntregaDetailPage() {
  const { tareaId: tareaIdParam, entregaId: entregaIdParam } = useParams();
  const parsedTareaId = Number(tareaIdParam);
  const tareaId =
    Number.isSafeInteger(parsedTareaId) && parsedTareaId > 0 ? parsedTareaId : null;
  const parsedEntregaId = Number(entregaIdParam);
  const entregaId =
    Number.isSafeInteger(parsedEntregaId) && parsedEntregaId > 0
      ? parsedEntregaId
      : null;
  const query = useDocenteEntrega(entregaId);
  const entregasQuery = useDocenteTareaEntregas(
    tareaId ?? 0,
    {},
    tareaId !== null && entregaId !== null,
  );
  const entrega = query.data?.data ?? null;
  const entregas = (entregasQuery.data?.data.alumnos ?? [])
    .filter((alumno) => alumno.entrega_id !== null);
  const entregaIndex = entregas.findIndex((alumno) => alumno.entrega_id === entregaId);
  const calificacion =
    entregas.find((alumno) => alumno.entrega_id === entregaId)?.calificacion ?? null;
  const anterior = entregaIndex > 0 ? entregas[entregaIndex - 1] : null;
  const siguiente =
    entregaIndex >= 0 && entregaIndex < entregas.length - 1
      ? entregas[entregaIndex + 1]
      : null;
  const downloadMutation = useMutation({
    mutationFn: ({ archivoId }: { archivoId: number }) => {
      if (entregaId === null) {
        throw new Error("El identificador de la entrega no es válido.");
      }
      return downloadDocenteEntregaArchivo(entregaId, archivoId);
    },
    onSuccess: ({ archivo, nombre_original, mime }, { archivoId }) => {
      const file = mime ? new Blob([archivo], { type: mime }) : archivo;
      saveBlob(file, nombre_original ?? `archivo-${archivoId}`);
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "No se pudo descargar el archivo.")),
  });

  return (
    <CursoPageLayout variant="detail">
      <Link
        to={tareaId
          ? `/docente/tareas/${tareaId}/entregas`
          : "/docente"}
        className="course-back"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {tareaId ? "Volver a entregas de la tarea" : "Volver a mis cursos"}
      </Link>

      {entregaId === null ? (
        <CursoStatusMessage tone="error">
          El identificador de la entrega no es válido.
        </CursoStatusMessage>
      ) : query.isPending ? (
        <CursoStatusMessage tone="loading">
          Cargando entrega del alumno…
        </CursoStatusMessage>
      ) : query.error ? (
        <CursoStatusMessage tone="error">
          {query.error instanceof Error
            ? query.error.message
            : "No se pudo cargar la entrega."}
        </CursoStatusMessage>
      ) : entrega ? (
        <>
          <CursoPageHeader
            eyebrow="ENTREGA DEL ALUMNO"
            title={entrega.alumno.nombre}
            description={`Número de cuenta: ${entrega.alumno.numero_cuenta}`}
          />

          <div className="docente-entrega-detail-grid">
            <section className="docente-entrega-detail-card">
              <h2>Respuesta</h2>
              {entrega.texto ? (
                <p className="docente-entrega-detail-text">{entrega.texto}</p>
              ) : (
                <p className="docente-entrega-detail-empty">
                  El alumno no agregó texto a su entrega.
                </p>
              )}
            </section>

            <aside className="docente-entrega-detail-card" aria-label="Datos de la entrega">
              <dl>
                <div>
                  <dt>Estado</dt>
                  <dd>
                    <span className={`docente-entrega-status ${entrega.estado}`}>
                      {entrega.estado === "tardia" ? "Entregada con retardo" : "Entregada"}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Fecha de entrega</dt>
                  <dd>{formatDate(entrega.entregada_en)}</dd>
                </div>
              </dl>
            </aside>

            <section className="docente-entrega-detail-card docente-entrega-files">
              <h2><FileText aria-hidden="true" /> Archivos adjuntos</h2>
              {entrega.archivos.length > 0 ? (
                <ul>
                  {entrega.archivos.map((archivo) => (
                    <li key={archivo.id}>
                      <div>
                        <FileText aria-hidden="true" />
                        <span>
                          <strong>{archivo.nombre_original}</strong>
                          <small>{archivo.mime} · {archivo.tamano.toLocaleString("es-MX")} bytes</small>
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={downloadMutation.isPending}
                        onClick={() => downloadMutation.mutate({ archivoId: archivo.id })}
                      >
                        <Download aria-hidden="true" />
                        {downloadMutation.isPending &&
                        downloadMutation.variables?.archivoId === archivo.id
                          ? "Descargando…"
                          : "Descargar"}
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="docente-entrega-detail-empty">
                  Esta entrega no tiene archivos adjuntos.
                </p>
              )}
            </section>
            <DocenteCalificarEntregaForm
              key={calificacion
                ? `${entrega.actividad_id}-${entrega.alumno_id}-${calificacion.id}-${calificacion.puntaje}-${calificacion.comentarios ?? ""}`
                : `${entrega.actividad_id}-${entrega.alumno_id}-sin-calificacion`}
              actividadId={entrega.actividad_id}
              alumnoId={entrega.alumno_id}
              calificacion={calificacion}
            />
          </div>

          {entregasQuery.error && (
            <CursoStatusMessage tone="alert">
              {entregasQuery.error instanceof Error
                ? entregasQuery.error.message
                : "No se pudo cargar la navegación entre entregas."}
            </CursoStatusMessage>
          )}
          <nav className="docente-entrega-navigation" aria-label="Navegación entre entregas">
            {anterior ? (
              <Link
                className={buttonVariants({ variant: "outline" })}
                to={`/docente/tareas/${tareaId}/entregas/${anterior.entrega_id}`}
              >
                <ArrowLeft aria-hidden="true" /> Anterior
              </Link>
            ) : (
              <Button type="button" variant="outline" disabled>
                <ArrowLeft aria-hidden="true" /> Anterior
              </Button>
            )}
            {siguiente ? (
              <Link
                className={buttonVariants({ variant: "outline" })}
                to={`/docente/tareas/${tareaId}/entregas/${siguiente.entrega_id}`}
              >
                Siguiente <ArrowRight aria-hidden="true" />
              </Link>
            ) : (
              <Button type="button" variant="outline" disabled>
                Siguiente <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </nav>
        </>
      ) : null}
    </CursoPageLayout>
  );
}
