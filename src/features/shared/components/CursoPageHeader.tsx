import "./CursoPageHeader.css";

interface CursoPageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function CursoPageHeader({ eyebrow, title, description }: CursoPageHeaderProps) {
  return (
    <header className="course-header">
      <span className="course-eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
