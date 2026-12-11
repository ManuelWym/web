import { useRef, type KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import "./CursoDetailTabs.css";

export interface CursoDetailTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface CursoDetailTabsProps {
  tabs: CursoDetailTab[];
  selectedTab: string;
  onSelect: (tabId: string) => void;
}

export function CursoDetailTabs({ tabs, selectedTab, onSelect }: CursoDetailTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = tabs.findIndex((tab) => tab.id === selectedTab);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    onSelect(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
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
          onClick={() => onSelect(tabId)}
          onKeyDown={handleTabKeyDown}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
