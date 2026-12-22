export interface Rubro {
  id: number;
  curso_id: number;
  nombre: string;
  porcentaje: number;
}

export interface CursoRubros {
  curso_id: number;
  rubros: Rubro[];
  suma_porcentajes: number;
  suma_valida: boolean;
}

export interface RubroPayload {
  nombre: string;
  porcentaje: number;
}
