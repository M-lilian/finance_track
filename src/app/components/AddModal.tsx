import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type {
  AddKind,
  Pot,
  RecurringBill,
  Transaction,
  TransactionType,
} from "../types";
import {
  firstError,
  parseAmount,
  validateAmount,
  validateCategory,
  validateDate,
  validateDay,
  validateLabel,
} from "../validation";

interface AddModalProps {
  open: boolean;
  onClose: () => void;
  onAddTransaction: (t: Transaction) => void;
  onAddPot: (p: Pot) => void;
  onAddBill: (b: RecurringBill) => void;
}

const today = (): string => new Date().toISOString().slice(0, 10);

export function AddModal({
  open,
  onClose,
  onAddTransaction,
  onAddPot,
  onAddBill,
}: AddModalProps) {
  const [kind, setKind] = useState<AddKind>("transaction");

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [date, setDate] = useState<string>(today());

  const [potName, setPotName] = useState<string>("");
  const [potTarget, setPotTarget] = useState<string>("");

  const [billName, setBillName] = useState<string>("");
  const [billAmount, setBillAmount] = useState<string>("");
  const [billCategory, setBillCategory] = useState<string>("");
  const [billDay, setBillDay] = useState<string>("1");

  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setError("");
    }
  }, [open]);

  useEffect(() => {
    setError("");
  }, [kind]);

  if (!open) return null;

  const reset = (): void => {
    setAmount("");
    setCategory("");
    setDescription("");
    setPotName("");
    setPotTarget("");
    setBillName("");
    setBillAmount("");
    setBillCategory("");
    setBillDay("1");
    setError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    if (kind === "transaction") {
      const err = firstError(
        validateAmount(amount),
        validateCategory(category),
        validateDate(date),
      );
      if (err) {
        setError(err);
        return;
      }
      onAddTransaction({
        id: crypto.randomUUID(),
        type,
        amount: parseAmount(amount),
        category: category.trim(),
        description: description.trim(),
        date,
      });
    } else if (kind === "pot") {
      const err = firstError(
        validateLabel(potName, "Pot name"),
        validateAmount(potTarget),
      );
      if (err) {
        setError(err);
        return;
      }
      onAddPot({
        id: crypto.randomUUID(),
        name: potName.trim(),
        target: parseAmount(potTarget),
        saved: 0,
      });
    } else {
      const err = firstError(
        validateLabel(billName, "Bill name"),
        validateAmount(billAmount),
        validateCategory(billCategory),
        validateDay(billDay),
      );
      if (err) {
        setError(err);
        return;
      }
      onAddBill({
        id: crypto.randomUUID(),
        name: billName.trim(),
        amount: parseAmount(billAmount),
        category: billCategory.trim(),
        dueDay: parseInt(billDay, 10),
      });
    }

    reset();
    onClose();
  };

  const tabs: { id: AddKind; label: string }[] = [
    { id: "transaction", label: "Transaction" },
    { id: "pot", label: "Pot" },
    { id: "bill", label: "Bill" },
  ];

  return (
    <div className="fos-overlay fos-fade-in" onClick={onClose}>
      <div
        className="fos-card fos-scale-in w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.25)" }}
      >
        <div
          className="flex items-center justify-between px-6 py-4 sticky top-0 z-10"
          style={{
            borderBottom: "1px solid var(--fos-border)",
            background: "var(--fos-surface)",
          }}
        >
          <div>
            <div className="fos-label">// Quick Add</div>
            <div className="mt-1" style={{ color: "var(--fos-text)" }}>
              Add new entry
            </div>
          </div>
          <button onClick={onClose} className="fos-icon-btn" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 pt-5">
          <div
            className="inline-flex p-1 rounded-lg"
            style={{
              background: "var(--fos-surface-2)",
              border: "1px solid var(--fos-border)",
            }}
          >
            {tabs.map((t) => {
              const active = kind === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setKind(t.id)}
                  className="px-4 py-1.5 rounded-md transition-all"
                  style={{
                    background: active ? "var(--fos-accent)" : "transparent",
                    color: active ? "var(--fos-accent-text)" : "var(--fos-text-muted)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4" noValidate>
          {kind === "transaction" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="fos-label mb-1.5">Type</div>
                  <select
                    value={type}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      setType(e.target.value as TransactionType)
                    }
                    className="fos-input"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <div className="fos-label mb-1.5">Amount</div>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setAmount(e.target.value)
                    }
                    placeholder="0.00"
                    className="fos-input"
                  />
                </div>
              </div>
              <div>
                <div className="fos-label mb-1.5">Category</div>
                <input
                  type="text"
                  maxLength={40}
                  value={category}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCategory(e.target.value)
                  }
                  placeholder="e.g. Food, Salary"
                  className="fos-input"
                />
              </div>
              <div>
                <div className="fos-label mb-1.5">Description</div>
                <input
                  type="text"
                  maxLength={120}
                  value={description}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setDescription(e.target.value)
                  }
                  placeholder="Optional note"
                  className="fos-input"
                />
              </div>
              <div>
                <div className="fos-label mb-1.5">Date</div>
                <input
                  type="date"
                  value={date}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setDate(e.target.value)
                  }
                  className="fos-input"
                />
              </div>
            </>
          )}

          {kind === "pot" && (
            <>
              <div>
                <div className="fos-label mb-1.5">Pot Name</div>
                <input
                  type="text"
                  maxLength={60}
                  value={potName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPotName(e.target.value)
                  }
                  placeholder="e.g. Vacation Fund"
                  className="fos-input"
                />
              </div>
              <div>
                <div className="fos-label mb-1.5">Target Amount</div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={potTarget}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPotTarget(e.target.value)
                  }
                  placeholder="0.00"
                  className="fos-input"
                />
              </div>
            </>
          )}

          {kind === "bill" && (
            <>
              <div>
                <div className="fos-label mb-1.5">Bill Name</div>
                <input
                  type="text"
                  maxLength={60}
                  value={billName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setBillName(e.target.value)
                  }
                  placeholder="e.g. Netflix"
                  className="fos-input"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <div className="fos-label mb-1.5">Amount</div>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={billAmount}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBillAmount(e.target.value)
                    }
                    placeholder="0.00"
                    className="fos-input"
                  />
                </div>
                <div>
                  <div className="fos-label mb-1.5">Category</div>
                  <input
                    type="text"
                    maxLength={40}
                    value={billCategory}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBillCategory(e.target.value)
                    }
                    placeholder="Subscription"
                    className="fos-input"
                  />
                </div>
                <div>
                  <div className="fos-label mb-1.5">Due day</div>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={billDay}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBillDay(e.target.value)
                    }
                    className="fos-input"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div
              className="rounded-lg px-3 py-2 text-sm"
              style={{
                background: "var(--fos-surface-2)",
                border: "1px solid var(--fos-border)",
                color: "var(--fos-text)",
              }}
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="fos-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fos-btn">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
