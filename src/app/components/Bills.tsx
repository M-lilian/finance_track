import type { RecurringBill } from "../types";
import { Trash2, Calendar } from "lucide-react";

interface BillsProps {
  bills: RecurringBill[];
  onDelete: (id: string) => void;
}

const formatUSD = (n: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const ordinal = (n: number): string => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export function Bills({ bills, onDelete }: BillsProps) {
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const sorted = [...bills].sort((a, b) => a.dueDay - b.dueDay);

  return (
    <div className="space-y-8">
      <header className="fos-fade-up flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="fos-label">// Recurring</div>
          <h1 className="mt-1" style={{ color: "var(--fos-text)" }}>
            Bills & Subscriptions
          </h1>
          <p className="mt-1" style={{ color: "var(--fos-text-muted)" }}>
            {bills.length} active
          </p>
        </div>
        <div className="fos-card p-4 min-w-[180px]">
          <div className="fos-label">Total / Month</div>
          <div className="mt-1" style={{ color: "var(--fos-text)" }}>
            {formatUSD(total)}
          </div>
        </div>
      </header>

      {sorted.length === 0 ? (
        <div
          className="fos-card p-12 text-center fos-fade-up"
          style={{ color: "var(--fos-text-muted)" }}
        >
          No recurring bills yet. Use + Add to create one.
        </div>
      ) : (
        <div className="fos-card overflow-hidden fos-fade-up">
          {sorted.map((b, idx) => (
            <div
              key={b.id}
              className="flex items-center justify-between px-6 py-5 group transition-colors fos-fade-up fos-stagger"
              style={{
                borderTop: idx === 0 ? "none" : "1px solid var(--fos-border)",
                ["--i" as string]: idx,
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.background = "var(--fos-surface-2)";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              <div className="flex items-center gap-4">
                <span
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    background: "var(--fos-surface-2)",
                    border: "1px solid var(--fos-border)",
                    color: "var(--fos-text)",
                  }}
                >
                  <Calendar size={16} />
                </span>
                <div>
                  <div style={{ color: "var(--fos-text)" }}>{b.name}</div>
                  <div className="fos-label mt-0.5">
                    {b.category} · Due {ordinal(b.dueDay)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div style={{ color: "var(--fos-text)" }}>{formatUSD(b.amount)}</div>
                <button
                  onClick={() => onDelete(b.id)}
                  className="fos-icon-btn opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
