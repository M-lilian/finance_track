import { Search, Plus, Moon, Sun } from "lucide-react";
import type { Theme } from "../types";

interface CommandBarProps {
  query: string;
  onQueryChange: (v: string) => void;
  onAddClick: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function CommandBar({
  query,
  onQueryChange,
  onAddClick,
  theme,
  onToggleTheme,
}: CommandBarProps) {
  return (
    <div className="sticky top-4 z-30 mx-auto max-w-4xl px-4 fos-fade-in">
      <div
        className="fos-card flex items-center gap-2 px-2 py-2"
        style={{ boxShadow: "0 8px 30px rgba(0,0,0,0.06)" }}
      >
        <div className="flex items-center gap-2 flex-1 px-3">
          <Search size={16} style={{ color: "var(--fos-text-subtle)" }} />
          <input
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onQueryChange(e.target.value)}
            placeholder="Search transactions, pots, bills…"
            className="flex-1 bg-transparent py-2 focus:outline-none"
            style={{ color: "var(--fos-text)" }}
          />
          <kbd
            className="hidden md:inline-flex items-center px-2 py-0.5 text-xs rounded"
            style={{
              border: "1px solid var(--fos-border)",
              color: "var(--fos-text-muted)",
            }}
          >
            ⌘K
          </kbd>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          className="fos-icon-btn"
          aria-label="Toggle theme"
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        <button type="button" onClick={onAddClick} className="fos-btn">
          <Plus size={16} />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}
