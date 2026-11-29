import { Check, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ThemeMode } from "../../hooks/useTheme";

const options: Array<{ id: ThemeMode; label: string; Icon: LucideIcon }> = [
  { id: "auto", label: "Automático", Icon: Monitor },
  { id: "light", label: "Claro", Icon: Sun },
  { id: "dark", label: "Oscuro", Icon: Moon },
];

function CurrentIcon({ mode }: { mode: ThemeMode }) {
  const Icon = options.find(({ id }) => id === mode)?.Icon ?? Monitor;
  return <Icon size={18} />;
}

export function ThemeMenu({ mode, onChange }: { mode: ThemeMode; onChange: (mode: ThemeMode) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find(({ id }) => id === mode) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="theme-wrap" ref={ref}>
      <button
        className="icon-button"
        aria-label={`Tema: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <CurrentIcon mode={mode} />
      </button>
      {open && (
        <div className="menu-popover" role="menu" aria-label="Elegir tema">
          {options.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`menu-item ${mode === id ? "is-active" : ""}`}
              role="menuitemradio"
              aria-checked={mode === id}
              onClick={() => {
                onChange(id);
                setOpen(false);
              }}
            >
              <Icon size={16} />
              <span>{label}</span>
              {mode === id && <Check size={15} className="menu-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ThemeSwitch({ mode, onChange }: { mode: ThemeMode; onChange: (mode: ThemeMode) => void }) {
  return (
    <div className="theme-switch" role="group" aria-label="Tema">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`theme-switch-item ${mode === id ? "is-active" : ""}`}
          aria-pressed={mode === id}
          title={label}
          onClick={() => onChange(id)}
        >
          <Icon size={15} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
