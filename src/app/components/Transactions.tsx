import type { Transaction } from "../types";
import { ArrowDownRight, ArrowUpRight, Trash2 } from "lucide-react";

interface TransactionsProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  query: string;
}

const formatUSD = (n: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export function Transactions({ transactions, onDelete, query }: TransactionsProps) {
  const q = (query ?? "").trim().toLowerCase();
  const filtered = q
    ? transactions.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      )
    : transactions;

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  // group by date
  const groups = new Map<string, Transaction[]>();
  for (const t of sorted) {
    const arr = groups.get(t.date) ?? [];
    arr.push(t);
    groups.set(t.date, arr);
  }

  return (
    <div className="space-y-8">
      <header className="fos-fade-up">
        <div className="fos-label">// Activity</div>
        <h1 className="mt-1" style={{ color: "var(--fos-text)" }}>
          Transactions
        </h1>
        <p className="mt-1" style={{ color: "var(--fos-text-muted)" }}>
          {filtered.length} {filtered.length === 1 ? "entry" : "entries"}
        </p>
      </header>

      {sorted.length === 0 ? (
        <div
          className="fos-card fos-fade-up p-12 text-center"
          style={{ color: "var(--fos-text-muted)" }}
        >
          {q ? "No matches found." : "No transactions yet. Use the + Add button."}
        </div>
      ) : (
        <div className="space-y-8">
          {[...groups.entries()].map(([date, items], gi) => {
            const dayTotal = items.reduce(
              (s, t) => s + (t.type === "income" ? t.amount : -t.amount),
              0,
            );
            return (
              <section
                key={date}
                className="fos-fade-up fos-stagger"
                style={{ ["--i" as string]: gi }}
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <div className="fos-label">
                    {new Date(date).toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                  <div className="fos-label">
                    {dayTotal >= 0 ? "+" : "−"} {formatUSD(Math.abs(dayTotal))}
                  </div>
                </div>
                <div className="fos-card overflow-hidden">
                  {items.map((t, idx) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between px-6 py-5 group transition-colors"
                      style={{
                        borderTop: idx === 0 ? "none" : "1px solid var(--fos-border)",
                      }}
                      onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => {
                        e.currentTarget.style.background = "var(--fos-surface-2)";
                      }}
                      onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            background:
                              t.type === "income"
                                ? "var(--fos-accent)"
                                : "var(--fos-surface-2)",
                            color:
                              t.type === "income"
                                ? "var(--fos-accent-text)"
                                : "var(--fos-text)",
                            border: "1px solid var(--fos-border)",
                          }}
                        >
                          {t.type === "income" ? (
                            <ArrowDownRight size={16} />
                          ) : (
                            <ArrowUpRight size={16} />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate" style={{ color: "var(--fos-text)" }}>
                            {t.description || t.category}
                          </div>
                          <div className="fos-label mt-0.5">{t.category}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <div style={{ color: "var(--fos-text)" }}>
                          {t.type === "income" ? "+" : "−"} {formatUSD(t.amount)}
                        </div>
                        <button
                          onClick={() => onDelete(t.id)}
                          className="fos-icon-btn opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
