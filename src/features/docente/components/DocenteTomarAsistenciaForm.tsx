import { useState, type SubmitEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocenteAsistenciaAreaChart } from "@/features/docente/components/DocenteAsistenciaAreaChart";
import { SelectorAsistencia } from "@/features/docente/components/SelectorAsistencia";
import {
  useDocenteSesionSave,
  useDocenteSesionUpdate,
} from "@/features/docente/hooks/useDocenteSesiones";
import type {
  AsistenciaActualizacionPayload,
  AsistenciaRegistroPayload,
  EstadoAsistencia,
} from "@/features/docente/types/AsistenciaResource";
import type { DocenteTomarAsistenciaFormProps } from "@/features/docente/types/DocenteTomarAsistenciaForm";
import { listTodosCursoAlumnos } from "@/features/shared/services/CursoService";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";
import "@/features/shared/components/CursoAlumnosPanel.css";
import "./DocenteCursoDialog.css";

const ALUMNOS_POR_PAGINA = 15;

interface AsistenciaFormValue {
  estado: EstadoAsistencia;
  observacion: string;
}

function getTodayDate(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function DocenteTomarAsistenciaForm({
  cursoId,
  sesion,
  onCancel,
  onSaved,
}: DocenteTomarAsistenciaFormProps) {
  const today = getTodayDate();
  const [fecha, setFecha] = useState(sesion?.fecha ?? today);
  const [tema, setTema] = useState(sesion?.tema ?? "");
  const [asistencias, setAsistencias] = useState<Record<string, AsistenciaFormValue>>(
    () => Object.fromEntries(
      (sesion?.asistencias ?? []).map((asistencia) => [
        asistencia.alumno_id,
        { estado: asistencia.estado, observacion: asistencia.observacion ?? "" },
      ]),
    ),
  );
  const [paginaAlumnos, setPaginaAlumnos] = useState(1);
  const [error, setError] = useState("");
  const alumnosQuery = useQuery({
    queryKey: ["curso", cursoId, "alumnos", "asistencia"],
    queryFn: () => listTodosCursoAlumnos(cursoId),
    enabled: sesion === null,
  });
  const createMutation = useDocenteSesionSave(cursoId);
  const updateMutation = useDocenteSesionUpdate(cursoId, sesion?.id ?? null);
  const isSaving = sesion === null ? createMutation.isPending : updateMutation.isPending;
  const alumnos = sesion
    ? sesion.asistencias.map((asistencia) => ({
        alumno_id: Number(asistencia.alumno_id),
        numero_cuenta: asistencia.numero_cuenta,
        nombre: asistencia.nombre,
      }))
    : alumnosQuery.data ?? [];
  const isLoadingAlumnos = sesion === null && alumnosQuery.isPending;
  const alumnosError = sesion === null ? alumnosQuery.error : null;
  const totalPaginas = Math.ceil(alumnos.length / ALUMNOS_POR_PAGINA);
  const indiceInicio = (paginaAlumnos - 1) * ALUMNOS_POR_PAGINA;
  const alumnosVisibles = alumnos.slice(indiceInicio, indiceInicio + ALUMNOS_POR_PAGINA);
  const desde = alumnos.length > 0 ? indiceInicio + 1 : 0;
  const hasta = Math.min(indiceInicio + ALUMNOS_POR_PAGINA, alumnos.length);
  const estadosSesion = sesion
    ? sesion.asistencias.map(
        ({ alumno_id, estado }) => asistencias[alumno_id]?.estado ?? estado,
      )
    : [];

  const updateAsistencia = (alumnoId: string, changes: Partial<AsistenciaFormValue>) => {
    setAsistencias((current) => ({
      ...current,
      [alumnoId]: {
        estado: current[alumnoId]?.estado ?? "presente",
        observacion: current[alumnoId]?.observacion ?? "",
        ...changes,
        ...(changes.estado === "presente" ? { observacion: "" } : {}),
      },
    }));
    setError("");
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      if (sesion) {
        const originales = new Map(
          sesion.asistencias.map((asistencia) => [asistencia.alumno_id, asistencia]),
        );
        const cambios: AsistenciaActualizacionPayload[] = [];

        for (const alumno of alumnos) {
          const alumnoId = String(alumno.alumno_id);
          const asistencia = asistencias[alumnoId] ?? {
            estado: "presente",
            observacion: "",
          };
          const original = originales.get(alumnoId);
          if (!original) {
            throw new Error("No se encontró la asistencia original de un alumno.");
          }

          const observacion = asistencia.observacion.trim() || null;
          if (
            asistencia.estado !== original.estado ||
            observacion !== (original.observacion ?? null)
          ) {
            cambios.push({
              alumno_id: alumno.alumno_id,
              estado: asistencia.estado,
              observacion,
            });
          }
        }

        await updateMutation.mutateAsync({
          tema: tema.trim() || null,
          ...(cambios.length > 0 ? { asistencias: cambios } : {}),
        });
      } else {
        const ausencias: AsistenciaRegistroPayload[] = alumnos.flatMap((alumno) => {
          const asistencia = asistencias[String(alumno.alumno_id)] ?? {
            estado: "presente",
            observacion: "",
          };
          if (asistencia.estado === "presente") return [];

          return [{
            alumno_id: alumno.alumno_id,
            estado: asistencia.estado,
            observacion: asistencia.observacion.trim() || null,
          }];
        });

        await createMutation.mutateAsync({
          fecha,
          tema: tema.trim() || null,
          ...(ausencias.length > 0 ? { asistencias: ausencias } : {}),
        });
      }
      onSaved();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "No se pudo registrar la sesión."));
    }
  };

  return (
    <div className="space-y-6">
      <form
        className="course-sections-form rounded-xl border border-border bg-card shadow-sm"
        onSubmit={submit}
      >
        <label>
          Fecha <span aria-hidden="true">*</span>
          <input
            type="date"
            required
            max={today}
            disabled={sesion !== null}
            value={fecha}
            onChange={(event) => { setFecha(event.target.value); setError(""); }}
          />
          {sesion && <small>La fecha de una sesión existente no se puede cambiar.</small>}
        </label>

        <label>
          Tema
          <input
            type="text"
            maxLength={150}
            value={tema}
            onChange={(event) => { setTema(event.target.value); setError(""); }}
            placeholder="Tema de la sesión (opcional)"
          />
        </label>

        <div className="grid gap-3">
          <div>
            <h3 className="font-semibold text-foreground">Alumnos</h3>
            <p className="text-sm text-muted-foreground">
              Todos comienzan como presentes; cambia el estado de quienes no asistieron.
            </p>
          </div>

          {isLoadingAlumnos ? (
            <p role="status" className="text-sm text-muted-foreground">
              Cargando alumnos activos...
            </p>
          ) : alumnosError ? (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(alumnosError, "No se pudieron cargar los alumnos.")}
            </p>
          ) : alumnos.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hay alumnos activos en este curso.
            </p>
          ) : (
            <>
              <div className="course-students-heading">
                <p>{alumnos.length} alumnos activos</p>
              </div>
              <div className="course-table-wrap">
                <table className="course-table" aria-label="Lista de asistencia">
                  <thead>
                    <tr>
                      <th>Número de cuenta</th>
                      <th>Nombre</th>
                      <th>Estado</th>
                      <th>Observación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alumnosVisibles.map((alumno) => {
                      const asistencia = asistencias[String(alumno.alumno_id)] ?? {
                        estado: "presente" as const,
                        observacion: "",
                      };

                      return (
                        <tr key={alumno.alumno_id}>
                          <td>{alumno.numero_cuenta}</td>
                          <td>{alumno.nombre}</td>
                          <td>
                            <SelectorAsistencia
                              valor={asistencia.estado}
                              onChange={(estado) => updateAsistencia(String(alumno.alumno_id), { estado })}
                            />
                          </td>
                          <td>
                            {asistencia.estado !== "presente" ? (
                              <textarea
                                rows={1}
                                maxLength={255}
                                aria-label={`Observación de ${alumno.nombre}`}
                                value={asistencia.observacion}
                                onChange={(event) => updateAsistencia(
                                  String(alumno.alumno_id),
                                  { observacion: event.target.value },
                                )}
                                placeholder="Opcional"
                              />
                            ) : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {alumnos.length > 0 && (
                <nav className="course-pagination" aria-label="Paginación de alumnos">
                  <span>{desde}–{hasta} de {alumnos.length} alumnos</span>
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Página anterior de alumnos"
                      disabled={paginaAlumnos <= 1}
                      onClick={() => setPaginaAlumnos((pagina) => Math.max(1, pagina - 1))}
                    >
                      <ChevronLeft aria-hidden="true" />
                    </Button>
                    <span>Página {paginaAlumnos} de {totalPaginas}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Página siguiente de alumnos"
                      disabled={paginaAlumnos >= totalPaginas}
                      onClick={() => setPaginaAlumnos((pagina) => Math.min(totalPaginas, pagina + 1))}
                    >
                      <ChevronRight aria-hidden="true" />
                    </Button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        <div className="course-sections-form-actions">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isSaving || isLoadingAlumnos || Boolean(alumnosError)}
          >
            <Save aria-hidden="true" />
            {isSaving ? "Guardando..." : sesion ? "Guardar cambios" : "Guardar asistencia"}
          </Button>
        </div>
      </form>

      {sesion && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <DocenteAsistenciaAreaChart estados={estadosSesion} />
        </div>
      )}
    </div>
  );
}
