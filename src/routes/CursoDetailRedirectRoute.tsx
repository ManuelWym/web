import { Navigate, useParams } from "react-router";
import { getSavedCampusRole } from "@/features/auth/services/CampusRoleService";

/** Mantiene los enlaces antiguos `/cursos/:cursoId` enviándolos al detalle del rol actual. */
export function CursoDetailRedirectRoute() {
  const { cursoId = "" } = useParams();
  const role = getSavedCampusRole();

  if (!role) return <Navigate to="/unauthorized" replace />;
  return <Navigate to={`/${role}/cursos/${encodeURIComponent(cursoId)}`} replace />;
}
