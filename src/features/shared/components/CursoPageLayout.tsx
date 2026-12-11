import type { ReactNode } from "react";
import "./CursoPageLayout.css";

interface CursoPageLayoutProps {
  variant: "list" | "detail";
  children: ReactNode;
}

export function CursoPageLayout({ variant, children }: CursoPageLayoutProps) {
  return (
    <main className={variant === "detail" ? "course-detail-page" : "course-list-page"}>
      {children}
    </main>
  );
}
