import { useState } from "react";
import type { Budget, Pot, Transaction } from "../types";
import { Plus, Minus, Trash2 } from "lucide-react";
import {
  firstError,
  parseAmount,
  validateAmount,
  validateCategory,
} from "../validation";

interface PotsBudgetsProps {
  pots: Pot[];
  budgets: Budget[];
  transactions: Transaction[];
  onDeletePot: (id: string) => void;
  onAdjustPot: (id: string, delta: number) => void;
  onAddBudget: (b: Budget) => void;
  onDeleteBudget: (id: string) => void;
}

const formatUSD = (n: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export function PotsBudgets({
  pots,
  budgets,
  transactions,
  onDeletePot,
  onAdjustPot,
  onAddBudget,
  onDeleteBudget,
}: PotsBudgetsProps) {
  const [budgetCategory, setBudgetCategory] = useState<string>("");
  const [budgetLimit, setBudgetLimit] = useState<string>("");
  const [budgetError, setBudgetError] = useState<string>("");

  const handleAddBudget = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const err = firstError(
      validateCategory(budgetCategory),
      validateAmount(budgetLimit),
    );
    if (err) {
      setBudgetError(err);
      return;
    }
    onAddBudget({
      id: crypto.randomUUID(),
      category: budgetCategory.trim(),
      limit: parseAmount(budgetLimit),
    });
    setBudgetCategory("");
    setBudgetLimit("");
    setBudgetError("");
  };

  const spentByCategory = (cat: string): number =>
    transactions
      .filter((t) => t.type === "expense" && t.category.toLowerCase() === cat.toLowerCase())
      .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-10">
      <header className="fos-fade-up">
        <div className="fos-label">// Goals</div>
        <h1 className="mt-1" style={{ color: "var(--fos-text)" }}>
          Pots & Budgets
        </h1>
        <p className="mt-1" style={{ color: "var(--fos-text-muted)" }}>
          Save toward goals and cap your category spending.
        </p>
      </header>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="fos-label">Savings Pots</div>
            <div className="mt-0.5" style={{ color: "var(--fos-text)" }}>
              {pots.length} active
            </div>
          </div>
        </div>

        {pots.length === 0 ? (
          <div
            className="fos-card p-10 text-center fos-fade-up"
            style={{ color: "var(--fos-text-muted)" }}
          >
            No pots yet. Use + Add to create a savings goal.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pots.map((p, idx) => {
              const pct = Math.min(100, Math.round((p.saved / p.target) * 100));
              return (
                <div
                  key={p.id}
                  className="fos-card p-6 fos-fade-up fos-stagger"
                  style={{ ["--i" as string]: idx }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="fos-label">Pot</div>
                      <div className="mt-1" style={{ color: "var(--fos-text)" }}>
                        {p.name}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeletePot(p.id)}
                      className="fos-icon-btn"
                      aria-label="Delete pot"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-baseline justify-between">
                      <div style={{ color: "var(--fos-text)" }}>{formatUSD(p.saved)}</div>
                      <div className="fos-label">of {formatUSD(p.target)}</div>
                    </div>
                    <div className="fos-pill mt-3">
                      <span
                        className="fos-bar-anim"
                        style={{
                          width: `${pct}%`,
                          ["--bar-scale" as string]: 1,
                        }}
                      />
                    </div>
                    <div className="fos-label mt-2">{pct}% complete</div>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => onAdjustPot(p.id, 25)}
                      className="fos-btn-ghost flex-1"
                    >
                      <Plus size={14} /> $25
                    </button>
                    <button
                      onClick={() => onAdjustPot(p.id, -25)}
                      className="fos-btn-ghost flex-1"
                    >
                      <Minus size={14} /> $25
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="fos-label">Category Budgets</div>
            <div className="mt-0.5" style={{ color: "var(--fos-text)" }}>
              {budgets.length} set
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAddBudget}
          className="fos-card p-4 mb-4 fos-fade-up space-y-3"
          noValidate
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="text"
              maxLength={40}
              value={budgetCategory}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setBudgetCategory(e.target.value)
              }
              placeholder="Category (e.g. Food)"
              className="fos-input md:col-span-2"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              value={budgetLimit}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setBudgetLimit(e.target.value)
              }
              placeholder="Limit $"
              className="fos-input md:col-span-2"
            />
            <button type="submit" className="fos-btn">
              <Plus size={16} /> Set Budget
            </button>
          </div>
          {budgetError && (
            <div
              className="rounded-lg px-3 py-2 text-sm"
              style={{
                background: "var(--fos-surface-2)",
                border: "1px solid var(--fos-border)",
                color: "var(--fos-text)",
              }}
            >
              {budgetError}
            </div>
          )}
        </form>

        {budgets.length === 0 ? (
          <div
            className="fos-card p-10 text-center fos-fade-up"
            style={{ color: "var(--fos-text-muted)" }}
          >
            No budgets yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgets.map((b, idx) => {
              const spent = spentByCategory(b.category);
              const pct = Math.min(100, Math.round((spent / b.limit) * 100));
              const over = spent > b.limit;
              return (
                <div
                  key={b.id}
                  className="fos-card p-6 fos-fade-up fos-stagger"
                  style={{ ["--i" as string]: idx }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="fos-label">Budget</div>
                      <div className="mt-1" style={{ color: "var(--fos-text)" }}>
                        {b.category}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteBudget(b.id)}
                      className="fos-icon-btn"
                      aria-label="Delete budget"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="mt-6">
                    <div className="flex items-baseline justify-between">
                      <div style={{ color: "var(--fos-text)" }}>{formatUSD(spent)}</div>
                      <div className="fos-label">of {formatUSD(b.limit)}</div>
                    </div>
                    <div className="fos-pill mt-3">
                      <span
                        className="fos-bar-anim"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="fos-label mt-2">
                      {pct}% used {over && "· OVER"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
