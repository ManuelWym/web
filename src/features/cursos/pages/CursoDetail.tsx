import { useRef, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, GraduationCap, Hash, Layers, UserRound, Users } from "lucide-react";
import { Link, useParams } from "react-router";
import { CursoAlumnosPanel } from "@/features/cursos/components/CursoAlumnosPanel";
import { CursoSeccionesPanel } from "@/features/cursos/components/CursoSeccionesPanel";
import { getCurso } from "@/features/cursos/services/CursoService";
import { getSavedCampusRole } from "@/features/auth/services/CampusRoleService";
import { loadAccountProfile } from "@/features/auth/services/AccountProfileService";
import "./CursoDetail.css";

function getReturnPath(): string {
  switch (getSavedCampusRole()) {
    case "admin":
      return "/admin/cursos";
    case "docente":
      return "/docente";
    default:
      return "/alumno";
  }
}

export function CursoDetail() {
  const [activeTab, setActiveTab] = useState("informacion");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { cursoId } = useParams();
  const id = Number(cursoId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const role = getSavedCampusRole();
  const profile = loadAccountProfile();
  const courseQuery = useQuery({
    queryKey: ["curso", id],
    queryFn: () => getCurso(id),
    enabled: validId,
  });
  const canManageContent =
    role === "docente" &&
    courseQuery.data?.docente_id !== null &&
    profile?.id === String(courseQuery.data?.docente_id);
  const canConsultContent =
    role === "admin" ||
    role === "alumno" ||
    canManageContent;
  const tabs = [
    { id: "informacion", label: "Información del curso", icon: BookOpen },
    ...(canConsultContent ? [{ id: "contenido", label: "Contenido de la materia", icon: Layers }] : []),
    ...(role !== "alumno" ? [{ id: "participantes", label: "Participantes del curso", icon: Users }] : []),
  ];
  const selectedTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : "informacion";

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = tabs.findIndex((tab) => tab.id === selectedTab);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setActiveTab(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <main className="course-detail-page">
      <Link to={getReturnPath()} className="course-back">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a {role === "admin" ? "cursos" : "mis cursos"}
      </Link>

      {!validId ? (
        <p className="course-error" role="alert">El identificador del curso no es válido.</p>
      ) : courseQuery.isPending ? (
        <p className="course-empty" role="status">Cargando información del curso…</p>
      ) : courseQuery.error ? (
        <section className="course-access-error" aria-labelledby="course-access-error-title">
          <h1 id="course-access-error-title">No fue posible abrir el curso</h1>
          <p>{courseQuery.error instanceof Error ? courseQuery.error.message : "No se pudo cargar el curso."}</p>
        </section>
      ) : courseQuery.data ? (
        <>
          <header className="course-header">
            <span className="course-eyebrow">DETALLE DEL CURSO</span>
            <h1>{courseQuery.data.nombre}</h1>
            <p>{courseQuery.data.clave} · Grupo {courseQuery.data.grupo.nombre}</p>
          </header>

          <div className="course-detail-tabs" role="tablist" aria-label="Secciones del curso">
            {tabs.map(({ id: tabId, label, icon: Icon }, index) => (
              <button
                key={tabId}
                ref={(element) => { tabRefs.current[index] = element; }}
                id={`course-tab-${tabId}`}
                type="button"
                role="tab"
                aria-selected={selectedTab === tabId}
                aria-controls={`course-panel-${tabId}`}
                tabIndex={selectedTab === tabId ? 0 : -1}
                className={selectedTab === tabId ? "course-detail-tab active" : "course-detail-tab"}
                onClick={() => setActiveTab(tabId)}
                onKeyDown={handleTabKeyDown}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          <div
            className="course-detail-panel"
            id={`course-panel-${selectedTab}`}
            role="tabpanel"
            aria-labelledby={`course-tab-${selectedTab}`}
            tabIndex={0}
          >
            {selectedTab === "informacion" && (
              <section className="course-info-section" aria-labelledby="course-info-title">
                <header className="course-detail-section-heading">
                  <BookOpen aria-hidden="true" />
                  <h2 id="course-info-title">Información del curso</h2>
                </header>
                <div className="course-info-card">
                  <div className="course-info-item">
                    <BookOpen aria-hidden="true" />
                    <div><span>Materia</span><strong>{courseQuery.data.nombre}</strong></div>
                  </div>
                  <div className="course-info-item">
                    <Hash aria-hidden="true" />
                    <div><span>Clave</span><strong>{courseQuery.data.clave}</strong></div>
                  </div>
                  <div className="course-info-item">
                    <GraduationCap aria-hidden="true" />
                    <div><span>Grupo</span><strong>{courseQuery.data.grupo.nombre}</strong></div>
                  </div>
                  <div className="course-info-item">
                    <Layers aria-hidden="true" />
                    <div>
                      <span>Semestre</span>
                      <strong>{courseQuery.data.grupo.semestre.nombre || `Semestre ${courseQuery.data.grupo.semestre.numero}`}</strong>
                    </div>
                  </div>
                  <div className="course-info-item course-info-teacher">
                    <UserRound aria-hidden="true" />
                    <div>
                      <span>Docente</span>
                      <strong>{courseQuery.data.docente?.nombre ?? "Sin docente asignado"}</strong>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {selectedTab === "contenido" && canConsultContent && (
              <CursoSeccionesPanel
                cursoId={courseQuery.data.id}
                manage={canManageContent}
                soloPublicados={role === "alumno"}
              />
            )}

            {selectedTab === "participantes" && role !== "alumno" && (
              <CursoAlumnosPanel cursoId={courseQuery.data.id} />
            )}
          </div>
        </>
      ) : null}
    </main>
  );
}
