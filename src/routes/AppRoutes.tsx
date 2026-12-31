import { createBrowserRouter, Navigate } from "react-router";
import { AdminDashboard } from "@/features/admin/pages/AdminDashboard";
import { AdminCursos } from "@/features/admin/pages/AdminCursos";
import { AdminCursoDetail } from "@/features/admin/pages/AdminCursoDetail";
import { AdminGrupos } from "@/features/admin/pages/AdminGrupos";
import { AdminMaterias } from "@/features/admin/pages/AdminMaterias";
import { AdminUpdate } from "@/features/admin/pages/AdminUpdate";
import { AdminUsuarios } from "@/features/admin/pages/AdminUsuarios";
import { AlumnoCursoDetail } from "@/features/alumno/pages/AlumnoCursoDetail";
import { AlumnoTareaDetailPage } from "@/features/alumno/pages/AlumnoTareaDetailPage";
import { AlumnoMaterialDetailPage } from "@/features/alumno/pages/AlumnoMaterialDetailPage";
import { AlumnoPendientesPage } from "@/features/alumno/pages/AlumnoPendientesPage";
import { DashboardAlumno } from "@/features/alumno/pages/DashboardAlumno";
import { CampusFeaturePage } from "@/features/shared/pages/CampusFeaturePage";
import { DocenteCursoDetail } from "@/features/docente/pages/DocenteCursoDetail";
import { DocenteDashboard } from "@/features/docente/pages/DocenteDashboard";
import { DocenteTareaEntregasPage } from "@/features/docente/pages/DocenteTareaEntregasPage";
import { DocenteEntregaDetailPage } from "@/features/docente/pages/DocenteEntregaDetailPage";
import { DocenteTareaDetailPage } from "@/features/docente/pages/DocenteTareaDetailPage";
import { DocenteTomarAsistenciaPage } from "@/features/docente/pages/DocenteTomarAsistenciaPage";
import { ChangeNip } from "@/features/auth/pages/ChangeNip";
import { Profile } from "@/features/auth/pages/Profile";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { AlumnoLayout } from "@/layouts/AlumnoLayout";
import { DocenteLayout } from "@/layouts/DocenteLayout";
import { CampusHomeRoute } from "@/routes/CampusHomeRoute";
import { CursoDetailRedirectRoute } from "@/routes/CursoDetailRedirectRoute";
import { LoginRoute } from "@/routes/LoginRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { RoleProtectedRoute } from "@/routes/RoleProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthLayout />,
    children: [
      {
        path: "login",
        element: <LoginRoute />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            index: true,
            element: <CampusHomeRoute />,
          },
          {
            path: "perfil",
            element: <Profile />,
          },
          {
            path: "cambiar-nip",
            element: <ChangeNip />,
          },
          {
            path: "cursos/:cursoId",
            element: <CursoDetailRedirectRoute />,
          },
          {
            path: "mensajes",
            element: (
              <CampusFeaturePage
                title="Mensajes de plataforma"
                description="Aquí encontrarás los avisos y mensajes de tu campus."
              />
            ),
          },
          {
            path: "unauthorized",
            element: (
              <CampusFeaturePage
                title="Acceso no autorizado"
                description="Tu cuenta no tiene permisos para acceder a esta sección."
              />
            ),
          },
          {
            element: (
              <RoleProtectedRoute allowedRoles={["alumno", "docente"]} />
            ),
            children: [
              {
                path: "calificaciones",
                element: (
                  <CampusFeaturePage
                    title="Calificaciones"
                    description="Aquí podrás consultar tus calificaciones cuando esta sección esté disponible."
                  />
                ),
              },
            ],
          },
          {
            element: <RoleProtectedRoute allowedRoles={["alumno"]} />,
            children: [
              {
                path: "alumno",
                element: <AlumnoLayout />,
                children: [
                  { index: true, element: <DashboardAlumno /> },
                  { path: "pendientes", element: <AlumnoPendientesPage /> },
                  { path: "cursos/:cursoId", element: <AlumnoCursoDetail /> },
                  { path: "tareas/:tareaId", element: <AlumnoTareaDetailPage /> },
                  {
                    path: "cursos/:cursoId/materiales/:materialId",
                    element: <AlumnoMaterialDetailPage />,
                  },
                ],
              },
            ],
          },
          {
            element: <RoleProtectedRoute allowedRoles={["docente"]} />,
            children: [
              {
                path: "docente",
                element: <DocenteLayout />,
                children: [
                  { index: true, element: <DocenteDashboard /> },
                  { path: "cursos/:cursoId", element: <DocenteCursoDetail /> },
                  { path: "tareas/:tareaId/entregas/:entregaId", element: <DocenteEntregaDetailPage /> },
                  { path: "tareas/:tareaId/entregas", element: <DocenteTareaEntregasPage /> },
                  { path: "tareas/:tareaId", element: <DocenteTareaDetailPage /> },
                  { path: "cursos/:cursoId/asistencia/nueva", element: <DocenteTomarAsistenciaPage /> },
                  { path: "cursos/:cursoId/asistencia/:sesionId/editar", element: <DocenteTomarAsistenciaPage /> },
                ],
              },
            ],
          },
          {
            element: <RoleProtectedRoute allowedRoles={["admin"]} />,
            children: [
              {
                path: "admin",
                element: <AdminLayout />,
                children: [
                  {
                    element: <AdminDashboard />,
                    children: [
                      {
                        index: true,
                        element: <Navigate to="usuarios" replace />,
                      },
                      { path: "usuarios", element: <AdminUsuarios /> },
                      { path: "materias", element: <AdminMaterias /> },
                      { path: "grupos", element: <AdminGrupos /> },
                      { path: "cursos", element: <AdminCursos /> },
                    ],
                  },
                  { path: "cursos/:cursoId", element: <AdminCursoDetail /> },
                  { path: "update", element: <AdminUpdate /> },
                ],
              },
            ],
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
