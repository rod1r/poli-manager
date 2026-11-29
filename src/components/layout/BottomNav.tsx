import { navigation, type AppView } from "./nav";

export function BottomNav({ view, onChange }: { view: AppView; onChange: (view: AppView) => void }) {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {navigation.map(({ id, label, shortLabel, Icon }) => (
        <button
          className={`bottom-nav-item ${view === id ? "is-active" : ""}`}
          key={id}
          onClick={() => onChange(id)}
          aria-current={view === id ? "page" : undefined}
          aria-label={label}
        >
          <Icon size={20} strokeWidth={view === id ? 2.1 : 1.7} />
          <span>{shortLabel}</span>
        </button>
      ))}
    </nav>
  );
}
