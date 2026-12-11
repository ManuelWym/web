import { Search } from "lucide-react";
import "./MisCursosSearch.css";

interface MisCursosSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function MisCursosSearch({ value, onChange }: MisCursosSearchProps) {
  return (
    <label className="course-name-search">
      Buscar curso
      <span>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={value}
          placeholder="Nombre del curso"
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
    </label>
  );
}
