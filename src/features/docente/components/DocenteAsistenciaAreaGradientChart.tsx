import { useId, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { DocenteAsistenciaAreaGradientChartProps } from "@/features/docente/types/DocenteAsistenciaAreaGradientChart";

const chartConfig: ChartConfig = {
  presente: {
    label: "Presente",
    color: "#059669",
  },
  ausente: {
    label: "Ausente",
    color: "#e11d48",
  },
  retardo: {
    label: "Retardo",
    color: "#f59e0b",
  },
  justificado: {
    label: "Justificado",
    color: "#0284c7",
  },
};

const fechaFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
});

interface SesionAsistenciaChartData {
  sesionId: string;
  fecha: string;
  presente: number;
  ausente: number;
  retardo: number;
  justificado: number;
}

function crearPuntoSesion(sesionId: string, fecha: string): SesionAsistenciaChartData {
  return {
    sesionId,
    fecha,
    presente: 0,
    ausente: 0,
    retardo: 0,
    justificado: 0,
  };
}

function getTimestamp(fecha: string): number | null {
  const timestamp = Date.parse(fecha);
  return Number.isNaN(timestamp) ? null : timestamp;
}

function formatFecha(fecha: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(fecha);

  return Number.isNaN(date.getTime()) ? fecha : fechaFormatter.format(date);
}

function compareSesiones(a: SesionAsistenciaChartData, b: SesionAsistenciaChartData): number {
  const timestampA = getTimestamp(a.fecha);
  const timestampB = getTimestamp(b.fecha);

  if (timestampA === null) return timestampB === null ? a.sesionId.localeCompare(b.sesionId) : 1;
  if (timestampB === null) return -1;
  return timestampA - timestampB || a.sesionId.localeCompare(b.sesionId);
}

export function DocenteAsistenciaAreaGradientChart({
  registros,
  sesiones,
  alcance = "grupo",
}: DocenteAsistenciaAreaGradientChartProps) {
  const gradientId = `asistencia-area-${useId().replace(/:/g, "")}`;
  const datos = useMemo(() => {
    const sesionesPorId = new Map<string, SesionAsistenciaChartData>();

    for (const sesion of sesiones) {
      sesionesPorId.set(sesion.id, crearPuntoSesion(sesion.id, sesion.fecha));
    }

    for (const registro of registros) {
      let sesion = sesionesPorId.get(registro.sesion_id);
      if (!sesion) {
        sesion = crearPuntoSesion(registro.sesion_id, registro.fecha);
        sesionesPorId.set(registro.sesion_id, sesion);
      }
      sesion[registro.estado] += 1;
    }

    return [...sesionesPorId.values()].sort(compareSesiones);
  }, [registros, sesiones]);

  const titulo = alcance === "alumno" ? "Mi asistencia por sesión" : "Asistencia por sesión";
  const descripcion = alcance === "alumno"
    ? "Tu estado de asistencia en cada sesión registrada del curso."
    : "Número de alumnos en cada estado a lo largo de las sesiones del curso.";

  if (datos.length === 0) {
    return (
      <section aria-labelledby="attendance-area-gradient-chart-title">
        <h2 id="attendance-area-gradient-chart-title">{titulo}</h2>
        <p role="status">No hay sesiones para mostrar en el gráfico.</p>
      </section>
    );
  }

  return (
    <section className="space-y-4" aria-labelledby="attendance-area-gradient-chart-title">
      <div>
        <h2 id="attendance-area-gradient-chart-title" className="text-lg font-semibold">
          {titulo}
        </h2>
        <p className="text-sm text-muted-foreground">
          {descripcion}
        </p>
      </div>

      <ChartContainer
        config={chartConfig}
        className="h-[400px] w-full"
        role="img"
        aria-label={alcance === "alumno"
          ? "Gráfico del historial de asistencia del alumno por sesión"
          : "Gráfico de área apilada con degradado de asistencia por sesión"}
      >
        <AreaChart data={datos} accessibilityLayer>
          <defs>
            {(["presente", "ausente", "retardo", "justificado"] as const).map((estado) => (
              <linearGradient
                key={estado}
                id={`${gradientId}-${estado}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={`var(--color-${estado})`}
                  stopOpacity={0.65}
                />
                <stop
                  offset="95%"
                  stopColor={`var(--color-${estado})`}
                  stopOpacity={0.05}
                />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="fecha"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={formatFecha}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            width={36}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                labelFormatter={(label) => formatFecha(String(label))}
                indicator="line"
              />
            }
          />
          <ChartLegend content={<ChartLegendContent className="flex-wrap" />} />
          {(["presente", "ausente", "retardo", "justificado"] as const).map((estado) => (
            <Area
              key={estado}
              dataKey={estado}
              type="monotone"
              stackId="asistencia"
              stroke={`var(--color-${estado})`}
              fill={`url(#${gradientId}-${estado})`}
              fillOpacity={1}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </section>
  );
}
