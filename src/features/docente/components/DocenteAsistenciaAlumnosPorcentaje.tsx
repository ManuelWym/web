import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { DocenteAsistenciaAlumnosPorcentajeProps } from "@/features/docente/types/DocenteAsistenciaAlumnosPorcentaje";

const porcentajeFormatter = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 1,
});

type OrdenPorcentaje = "desc" | "asc";

function normalizeSearchValue(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function DocenteAsistenciaAlumnosPorcentaje({
  alumnos,
}: DocenteAsistenciaAlumnosPorcentajeProps) {
  const [buscarAlumno, setBuscarAlumno] = useState("");
  const [ordenPorcentaje, setOrdenPorcentaje] = useState<OrdenPorcentaje>("desc");
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const alumnosOrdenados = useMemo(() => {
    const termino = normalizeSearchValue(buscarAlumno.trim());
    const alumnosFiltrados = alumnos.filter((alumno) =>
      normalizeSearchValue(alumno.nombre).includes(termino),
    );

    return alumnosFiltrados.sort((a, b) => {
      if (a.porcentaje === null) return b.porcentaje === null ? a.nombre.localeCompare(b.nombre, "es") : 1;
      if (b.porcentaje === null) return -1;

      const diferencia = ordenPorcentaje === "desc"
        ? b.porcentaje - a.porcentaje
        : a.porcentaje - b.porcentaje;
      return diferencia || a.nombre.localeCompare(b.nombre, "es");
    });
  }, [alumnos, buscarAlumno, ordenPorcentaje]);
  const alumnosVisibles = mostrarTodos ? alumnosOrdenados : alumnosOrdenados.slice(0, 5);

  return (
    <section
      className="grid gap-4 rounded-md border border-border bg-background p-5 shadow-[0_8px_24px_rgba(8,33,84,0.06)]"
      aria-labelledby="porcentaje-alumnos-heading"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            id="porcentaje-alumnos-heading"
            className="m-0 text-lg font-semibold text-[var(--uas-blue)]"
          >
            Porcentaje de asistencia por alumno
          </h2>
          <p className="text-sm text-muted-foreground">
            Vista previa de hasta cinco alumnos. Los porcentajes sin datos aparecen al final.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="grid gap-1 text-sm font-medium">
            Buscar por nombre
            <input
              type="search"
              value={buscarAlumno}
              onChange={(event) => setBuscarAlumno(event.target.value)}
              placeholder="Nombre del alumno"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Ordenar porcentaje
            <select
              value={ordenPorcentaje}
              onChange={(event) => setOrdenPorcentaje(
                event.target.value === "asc" ? "asc" : "desc",
              )}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="desc">Mayor a menor</option>
              <option value="asc">Menor a mayor</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Mostrando {alumnosVisibles.length} de {alumnosOrdenados.length} alumnos
        </p>
        {alumnosOrdenados.length > 5 && (
          <Button
            type="button"
            variant="outline"
            className="border-[var(--uas-blue)] bg-[var(--uas-blue)] text-white hover:bg-[var(--uas-blue)] hover:text-white hover:brightness-110"
            aria-expanded={mostrarTodos}
            aria-controls="porcentaje-alumnos-table-body"
            onClick={() => setMostrarTodos((current) => !current)}
          >
            {mostrarTodos ? "Mostrar solo 5" : "Ver todos los alumnos"}
          </Button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table
          className="w-full border-collapse text-left"
          aria-label="Porcentaje de asistencia por alumno"
        >
          <thead className="text-xs font-semibold text-muted-foreground">
            <tr>
              <th scope="col" className="whitespace-nowrap border-b border-border p-3">
                Alumno
              </th>
              <th scope="col" className="whitespace-nowrap border-b border-border p-3">
                Porcentaje de asistencia
              </th>
            </tr>
          </thead>
          <tbody id="porcentaje-alumnos-table-body">
            {alumnosVisibles.map((alumno) => (
              <tr key={alumno.alumno_id}>
                <td className="whitespace-nowrap border-b border-border p-3">
                  {alumno.nombre}
                </td>
                <td className="whitespace-nowrap border-b border-border p-3">
                  {alumno.porcentaje === null
                    ? "Sin datos"
                    : `${porcentajeFormatter.format(alumno.porcentaje)}%`}
                </td>
              </tr>
            ))}
            {alumnosVisibles.length === 0 && (
              <tr>
                <td colSpan={2} className="p-3 text-center text-muted-foreground">
                  {buscarAlumno.trim()
                    ? "No se encontraron alumnos con ese nombre."
                    : "No hay alumnos para mostrar."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
