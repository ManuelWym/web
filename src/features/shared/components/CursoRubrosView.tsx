import {
  CircleAlert,
  CircleCheck,
  Copy,
  Pencil,
  Plus,
  Scale,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CursoRubros } from "@/features/shared/types/Rubro";
import "./CursoRubros.css";

interface CursoRubrosViewProps {
  data: CursoRubros;
  manage?: boolean;
  onAdd?: () => void;
  onCopy?: () => void;
  onEdit?: (rubroId: number) => void;
  onDelete?: (rubroId: number) => void;
}

export function CursoRubrosView({
  data,
  manage = false,
  onAdd,
  onCopy,
  onEdit,
  onDelete,
}: CursoRubrosViewProps) {
  const suma = data.suma_porcentajes;
  const diferencia = Math.abs(100 - suma);
  const estado = data.suma_valida
    ? "La configuración está completa."
    : suma < 100
      ? `Faltan ${diferencia}% para completar la evaluación.`
      : `Excede en ${diferencia}% la evaluación.`;

  return (
    <section className="course-rubros" aria-labelledby="course-rubros-title">
      <div className="course-rubros-heading">
        <div>
          <span className="course-eyebrow">EVALUACIÓN</span>
          <h2 id="course-rubros-title"><Scale aria-hidden="true" /> Rubros de evaluación</h2>
          <p>Define cómo se calcula la calificación del curso.</p>
        </div>
        {manage && (
          <div className="course-rubros-actions">
            <Button type="button" variant="outline" onClick={onCopy}>
              <Copy aria-hidden="true" /> Copiar rubros
            </Button>
            <Button type="button" onClick={onAdd}>
              <Plus aria-hidden="true" /> Agregar rubro
            </Button>
          </div>
        )}
      </div>

      <div className={`course-rubros-sum ${data.suma_valida ? "valid" : "invalid"}`} aria-live="polite">
        <div>
          {data.suma_valida
            ? <CircleCheck size={20} aria-hidden="true" />
            : <CircleAlert size={20} aria-hidden="true" />}
          <span>
            <strong>{suma}%</strong>
            <small>{estado}</small>
          </span>
        </div>
        <div
          className="course-rubros-progress"
          role="progressbar"
          aria-label="Suma de porcentajes"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(suma, 100)}
        >
          <span style={{ width: `${Math.min(suma, 100)}%` }} />
        </div>
      </div>

      {!data.suma_valida && (
        <p className="course-rubros-warning" role="status">
          No se podrán publicar tareas ni exámenes hasta que la suma sea exactamente 100%.
        </p>
      )}

      <div className="course-rubros-table-wrap">
        <table className="course-rubros-table" aria-label="Rubros de evaluación del curso">
          <thead>
            <tr>
              <th>Rubro</th>
              <th>Porcentaje</th>
              {manage && <th><span className="course-rubros-visually-hidden">Acciones</span></th>}
            </tr>
          </thead>
          <tbody>
            {data.rubros.map((rubro) => (
              <tr key={rubro.id}>
                <td>{rubro.nombre}</td>
                <td><strong>{rubro.porcentaje}%</strong></td>
                {manage && (
                  <td>
                    <div className="course-rubros-row-actions">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${rubro.nombre}`}
                        onClick={() => onEdit?.(rubro.id)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Eliminar ${rubro.nombre}`}
                        onClick={() => onDelete?.(rubro.id)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {data.rubros.length === 0 && (
              <tr>
                <td colSpan={manage ? 3 : 2} className="course-rubros-empty">
                  Este curso aún no tiene rubros de evaluación.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
