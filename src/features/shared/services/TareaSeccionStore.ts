type TareaSeccionMap = Record<string, number[]>;

const assignments = new Map<number, TareaSeccionMap>();
const listeners = new Set<() => void>();
let version = 0;

function emit(): void {
  version += 1;
  listeners.forEach((listener) => listener());
}

function getMap(cursoId: number): TareaSeccionMap {
  return assignments.get(cursoId) ?? {};
}

export function subscribeTareaSecciones(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTareaSeccionesVersion(): number {
  return version;
}

export function getTareaSeccionMap(cursoId: number): TareaSeccionMap {
  return getMap(cursoId);
}

export function getTareaIdsPorSeccion(cursoId: number, seccionId: string): number[] {
  return getMap(cursoId)[seccionId] ?? [];
}

export function asignarTareaASeccion(
  cursoId: number,
  seccionId: string,
  tareaId: number,
): void {
  const current = getMap(cursoId);
  const next: TareaSeccionMap = {};

  Object.entries(current).forEach(([currentSeccionId, tareaIds]) => {
    next[currentSeccionId] = tareaIds.filter((id) => id !== tareaId);
  });
  next[seccionId] = [...(next[seccionId] ?? []), tareaId];
  assignments.set(cursoId, next);
  emit();
}

export function quitarTareaDeSecciones(cursoId: number, tareaId: number): void {
  const current = getMap(cursoId);
  const next: TareaSeccionMap = {};

  Object.entries(current).forEach(([seccionId, tareaIds]) => {
    next[seccionId] = tareaIds.filter((id) => id !== tareaId);
  });
  assignments.set(cursoId, next);
  emit();
}
