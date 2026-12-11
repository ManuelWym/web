import { useMemo } from "react";
import { Cell, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { EstadoAsistencia } from "@/features/docente/types/AsistenciaResource";
import type { DocenteAsistenciaAreaChartProps } from "@/features/docente/types/DocenteAsistenciaAreaChart";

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

export function DocenteAsistenciaAreaChart({
  estados,
  titulo = "Asistencia de la sesión",
  descripcion = "Distribución de estados para la sesión que se está editando.",
}: DocenteAsistenciaAreaChartProps) {
  const datos = useMemo(() => {
    const totales: Record<EstadoAsistencia, number> = {
      presente: 0,
      ausente: 0,
      retardo: 0,
      justificado: 0,
    };

    for (const estado of estados) {
      totales[estado] += 1;
    }

    return (["presente", "ausente", "retardo", "justificado"] as const).map(
      (estado) => ({ estado, cantidad: totales[estado] }),
    );
  }, [estados]);

  const totalRegistros = datos.reduce((total, dato) => total + dato.cantidad, 0);
  const porcentajeFormatter = new Intl.NumberFormat("es-MX", {
    style: "percent",
    maximumFractionDigits: 1,
  });

  if (totalRegistros === 0) {
    return (
      <section aria-labelledby="attendance-area-chart-title">
        <h2 id="attendance-area-chart-title">{titulo}</h2>
        <p role="status">No hay registros de asistencia para mostrar.</p>
      </section>
    );
  }

  return (
    <section className="space-y-4" aria-labelledby="attendance-area-chart-title">
      <div>
        <h2 id="attendance-area-chart-title" className="text-lg font-semibold">
          {titulo}
        </h2>
        <p className="text-sm text-muted-foreground">
          {descripcion}
        </p>
      </div>

      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square h-[440px] w-full max-w-[480px]"
        role="img"
        aria-label={`Gráfico de dona: ${titulo.toLowerCase()}`}
      >
        <PieChart accessibilityLayer>
          <ChartTooltip
            content={
              <ChartTooltipContent
                nameKey="estado"
                hideLabel
                indicator="dot"
              />
            }
          />
          <Pie
            data={datos}
            dataKey="cantidad"
            nameKey="estado"
            innerRadius="55%"
            outerRadius="85%"
            strokeWidth={4}
          >
            {datos.map((dato) => (
              <Cell
                key={dato.estado}
                fill={`var(--color-${dato.estado})`}
              />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        aria-label="Porcentaje por estado de asistencia"
      >
        {datos.map((dato) => (
          <div
            key={dato.estado}
            className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: chartConfig[dato.estado].color }}
                aria-hidden="true"
              />
              <span className="truncate text-sm text-muted-foreground">
                {chartConfig[dato.estado].label}
              </span>
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {porcentajeFormatter.format(dato.cantidad / totalRegistros)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
