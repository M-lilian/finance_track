import type { AppData, Transaction, View } from "../types";
import {
  ArrowDownRight,
  ArrowUpRight,
  TrendingUp,
  Wallet,
  ArrowLeftRight,
  PiggyBank,
  Receipt,
  ChevronRight,
} from "lucide-react";

interface DashboardProps {
  data: AppData;
  userName: string;
  query: string;
  onNavigate: (v: View) => void;
}

const formatUSD = (n: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);

export function Dashboard({ data, userName, query, onNavigate }: DashboardProps) {
  const income = data.transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expenses = data.transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;

  const q = (query ?? "").trim().toLowerCase();
  const filtered: Transaction[] = q
    ? data.transactions.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      )
    : data.transactions;

  const recent: Transaction[] = [...filtered]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const today = new Date().getDate();
  const upcoming = [...data.bills]
    .map((b) => ({ ...b, in: (b.dueDay - today + 31) % 31 }))
    .sort((a, b) => a.in - b.in)[0];

  const days: { label: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const total = data.transactions
      .filter((t) => t.type === "expense" && t.date === iso)
      .reduce((s, t) => s + t.amount, 0);
    days.push({
      label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      total,
    });
  }
  const maxDay = Math.max(1, ...days.map((d) => d.total));

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="fos-fade-up">
        <div className="fos-label">// Overview</div>
        <h1 className="mt-1" style={{ color: "var(--fos-text)" }}>
          Hello, {userName}.
        </h1>
        <p className="mt-1" style={{ color: "var(--fos-text-muted)" }}>
          {new Date().toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </header>

      {/* Balance / Income / Expenses — same horizontal line */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <SummaryCard
          i={0}
          label="Current Balance"
          value={formatUSD(balance)}
          icon={<Wallet size={16} />}
          inverted
          big
        />
        <SummaryCard
          i={1}
          label="Income"
          value={formatUSD(income)}
          icon={<ArrowDownRight size={16} />}
        />
        <SummaryCard
          i={2}
          label="Expenses"
          value={formatUSD(expenses)}
          icon={<ArrowUpRight size={16} />}
        />
      </section>

      {/* Quick shortcuts */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <ShortcutCard
          i={3}
          label="Transactions"
          sub={`${data.transactions.length} entries`}
          icon={<ArrowLeftRight size={16} />}
          onClick={() => onNavigate("transactions")}
        />
        <ShortcutCard
          i={4}
          label="Pots & Budgets"
          sub={`${data.pots.length} pots · ${data.budgets.length} budgets`}
          icon={<PiggyBank size={16} />}
          onClick={() => onNavigate("pots")}
        />
        <ShortcutCard
          i={5}
          label="Recurring"
          sub={`${data.bills.length} bills`}
          icon={<Receipt size={16} />}
          onClick={() => onNavigate("bills")}
        />
      </section>

      {/* Insights row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div
          className="lg:col-span-2 fos-card fos-fade-up fos-stagger p-6 sm:p-8"
          style={{ ["--i" as string]: 6 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="fos-label">Last 7 Days</div>
              <div className="mt-1 flex items-center gap-2" style={{ color: "var(--fos-text)" }}>
                <TrendingUp size={16} />
                <span>Spending</span>
              </div>
            </div>
            <div className="fos-label">Max {formatUSD(maxDay)}</div>
          </div>
          <div className="flex items-end gap-2 sm:gap-3 h-40 sm:h-44">
            {days.map((d, idx) => {
              const h = (d.total / maxDay) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                  <div className="w-full h-full flex items-end">
                    <div
                      className="w-full rounded-md fos-fade-up"
                      style={{
                        background: "var(--fos-accent)",
                        height: `${Math.max(3, h)}%`,
                        animationDelay: `${idx * 70}ms`,
                        opacity: d.total === 0 ? 0.15 : 1,
                      }}
                    />
                  </div>
                  <div className="fos-label" style={{ letterSpacing: "0.1em" }}>
                    {d.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="fos-card fos-fade-up fos-stagger p-6"
          style={{ ["--i" as string]: 7 }}
        >
          <div className="fos-label">Next Bill Due</div>
          <div className="mt-2" style={{ color: "var(--fos-text)" }}>
            {upcoming ? upcoming.name : "—"}
          </div>
          <div className="mt-1 text-sm" style={{ color: "var(--fos-text-muted)" }}>
            {upcoming
              ? `Day ${upcoming.dueDay} · ${formatUSD(upcoming.amount)}`
              : "Nothing scheduled"}
          </div>
          <div
            className="mt-6 pt-6"
            style={{ borderTop: "1px solid var(--fos-border)" }}
          >
            <div className="fos-label">Total Saved</div>
            <div className="mt-1" style={{ color: "var(--fos-text)" }}>
              {formatUSD(data.pots.reduce((s, p) => s + p.saved, 0))}
            </div>
          </div>
        </div>
      </section>

      {/* Recent */}
      <section
        className="fos-card fos-fade-up fos-stagger overflow-hidden"
        style={{ ["--i" as string]: 8 }}
      >
        <div
          className="px-5 sm:px-6 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--fos-border)" }}
        >
          <div className="fos-label">Recent Activity</div>
          <button
            type="button"
            onClick={() => onNavigate("transactions")}
            className="fos-label flex items-center gap-1 transition-colors"
            style={{ color: "var(--fos-text-muted)" }}
            onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.currentTarget.style.color = "var(--fos-text)";
            }}
            onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.currentTarget.style.color = "var(--fos-text-muted)";
            }}
          >
            View all <ChevronRight size={12} />
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 py-12 text-center" style={{ color: "var(--fos-text-muted)" }}>
            {q ? "No matching transactions." : "Add your first transaction to see it here."}
          </div>
        ) : (
          <ul>
            {recent.map((t, idx) => (
              <li
                key={t.id}
                className="px-5 sm:px-6 py-4 flex items-center justify-between fos-fade-up fos-stagger gap-3"
                style={{
                  borderTop: idx === 0 ? "none" : "1px solid var(--fos-border)",
                  ["--i" as string]: idx,
                }}
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      background:
                        t.type === "income" ? "var(--fos-accent)" : "var(--fos-surface-2)",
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
                    <div className="fos-label mt-0.5 truncate">
                      {t.category} · {t.date}
                    </div>
                  </div>
                </div>
                <div className="shrink-0" style={{ color: "var(--fos-text)" }}>
                  {t.type === "income" ? "+" : "−"} {formatUSD(t.amount)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

interface SummaryCardProps {
  i: number;
  label: string;
  value: string;
  icon: React.ReactNode;
  inverted?: boolean;
  big?: boolean;
}

function SummaryCard({ i, label, value, icon, inverted, big }: SummaryCardProps) {
  return (
    <div
      className="fos-card fos-fade-up fos-stagger p-5 sm:p-6"
      style={{
        ["--i" as string]: i,
        background: inverted ? "var(--fos-accent)" : "var(--fos-surface)",
        color: inverted ? "var(--fos-accent-text)" : "var(--fos-text)",
        border: inverted ? "1px solid var(--fos-accent)" : "1px solid var(--fos-border)",
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="fos-label"
          style={inverted ? { color: "rgba(255,255,255,0.7)" } : undefined}
        >
          {label}
        </span>
        <span style={{ opacity: 0.8 }}>{icon}</span>
      </div>
      <div
        className="mt-3"
        style={{
          fontWeight: 700,
          letterSpacing: "-0.02em",
          lineHeight: 1.05,
          fontSize: big ? "clamp(1.75rem, 4vw, 2.5rem)" : "clamp(1.4rem, 3vw, 1.9rem)",
        }}
      >
        {value}
      </div>
    </div>
  );
}

interface ShortcutCardProps {
  i: number;
  label: string;
  sub: string;
  icon: React.ReactNode;
  onClick: () => void;
}

function ShortcutCard({ i, label, sub, icon, onClick }: ShortcutCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fos-card fos-fade-up fos-stagger p-5 text-left flex items-center justify-between transition-all"
      style={{ ["--i" as string]: i }}
      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.style.background = "var(--fos-surface-2)";
        e.currentTarget.style.transform = "scale(1.02)";
      }}
      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.style.background = "var(--fos-surface)";
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{
            background: "var(--fos-surface-2)",
            border: "1px solid var(--fos-border)",
            color: "var(--fos-text)",
          }}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <div className="truncate" style={{ color: "var(--fos-text)" }}>
            {label}
          </div>
          <div className="fos-label mt-0.5 truncate">{sub}</div>
        </div>
      </div>
      <ChevronRight size={16} style={{ color: "var(--fos-text-subtle)" }} />
    </button>
  );
}
