import type { User, View } from "../types";
import { LayoutDashboard, ArrowLeftRight, PiggyBank, Receipt, LogOut } from "lucide-react";

interface SidebarProps {
  user: User;
  view: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
}

interface NavItem {
  id: View;
  label: string;
  icon: React.ReactNode;
}

export function Sidebar({ user, view, onNavigate, onLogout }: SidebarProps) {
  const items: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
    { id: "transactions", label: "Transactions", icon: <ArrowLeftRight size={16} /> },
    { id: "pots", label: "Pots & Budgets", icon: <PiggyBank size={16} /> },
    { id: "bills", label: "Recurring", icon: <Receipt size={16} /> },
  ];

  return (
    <aside
      className="w-64 min-h-screen sticky top-0 h-screen flex flex-col"
      style={{
        background: "var(--fos-surface)",
        borderRight: "1px solid var(--fos-border)",
      }}
    >
      <div className="p-6">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full fos-blink"
            style={{ background: "var(--fos-accent)" }}
          />
          <span style={{ color: "var(--fos-text)" }}>FINANCE_OS</span>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {items.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all"
              style={{
                background: active ? "var(--fos-accent)" : "transparent",
                color: active ? "var(--fos-accent-text)" : "var(--fos-text-muted)",
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
                if (!active) {
                  e.currentTarget.style.background = "var(--fos-surface-2)";
                  e.currentTarget.style.color = "var(--fos-text)";
                }
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
                if (!active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--fos-text-muted)";
                }
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3" style={{ borderTop: "1px solid var(--fos-border)" }}>
        <div
          className="px-3 py-3 mb-2 rounded-lg flex items-center gap-3"
          style={{ background: "var(--fos-surface-2)" }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              background: "var(--fos-accent)",
              color: "var(--fos-accent-text)",
              fontSize: "0.75rem",
              letterSpacing: "0.05em",
            }}
          >
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate" style={{ color: "var(--fos-text)" }}>
              {user.name}
            </div>
            <div
              className="truncate text-xs"
              style={{ color: "var(--fos-text-muted)" }}
            >
              {user.email}
            </div>
          </div>
        </div>
        <button onClick={onLogout} className="fos-btn-ghost w-full">
          <LogOut size={14} />
          Log Out
        </button>
      </div>
    </aside>
  );
}
