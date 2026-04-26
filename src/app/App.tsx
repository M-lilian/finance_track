import { useEffect, useState } from "react";
import type {
  AppData,
  Budget,
  Pot,
  RecurringBill,
  Theme,
  Transaction,
  User,
  View,
} from "./types";
import {
  clearUser,
  loadData,
  loadTheme,
  loadUser,
  saveData,
  saveTheme,
  saveUser,
} from "./storage";
import { AuthPage } from "./components/AuthPage";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { Transactions } from "./components/Transactions";
import { PotsBudgets } from "./components/PotsBudgets";
import { Bills } from "./components/Bills";
import { CommandBar } from "./components/CommandBar";
import { AddModal } from "./components/AddModal";

const emptyData: AppData = {
  transactions: [],
  pots: [],
  budgets: [],
  bills: [],
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<AppData>(emptyData);
  const [view, setView] = useState<View>("dashboard");
  const [theme, setTheme] = useState<Theme>("light");
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const [addOpen, setAddOpen] = useState<boolean>(false);

  useEffect(() => {
    const u = loadUser();
    setUser(u);
    setData(u ? loadData(u.id) : emptyData);
    setTheme(loadTheme());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && user) saveData(user.id, data);
  }, [data, hydrated, user]);

  useEffect(() => {
    document.documentElement.setAttribute("data-fos-theme", theme);
    if (hydrated) saveTheme(theme);
  }, [theme, hydrated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAddOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleAuth = (u: User): void => {
    saveUser(u);
    setUser(u);
    setData(loadData(u.id));
    setView("dashboard");
  };

  const handleLogout = (): void => {
    clearUser();
    setUser(null);
    setData(emptyData);
    setQuery("");
    setView("dashboard");
  };

  const addTransaction = (t: Transaction): void =>
    setData((d) => ({ ...d, transactions: [t, ...d.transactions] }));
  const deleteTransaction = (id: string): void =>
    setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }));

  const addPot = (p: Pot): void => setData((d) => ({ ...d, pots: [...d.pots, p] }));
  const deletePot = (id: string): void =>
    setData((d) => ({ ...d, pots: d.pots.filter((p) => p.id !== id) }));
  const adjustPot = (id: string, delta: number): void =>
    setData((d) => ({
      ...d,
      pots: d.pots.map((p) =>
        p.id === id ? { ...p, saved: Math.max(0, p.saved + delta) } : p,
      ),
    }));

  const addBudget = (b: Budget): void =>
    setData((d) => ({ ...d, budgets: [...d.budgets, b] }));
  const deleteBudget = (id: string): void =>
    setData((d) => ({ ...d, budgets: d.budgets.filter((b) => b.id !== id) }));

  const addBill = (b: RecurringBill): void =>
    setData((d) => ({ ...d, bills: [...d.bills, b] }));
  const deleteBill = (id: string): void =>
    setData((d) => ({ ...d, bills: d.bills.filter((b) => b.id !== id) }));

  const toggleTheme = (): void => setTheme((t) => (t === "light" ? "night" : "light"));

  if (!hydrated) {
    return <div className="min-h-screen" style={{ background: "var(--fos-bg)" }} />;
  }

  if (!user) {
    return <AuthPage onAuth={handleAuth} />;
  }

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "var(--fos-bg)", color: "var(--fos-text)" }}
    >
      <Sidebar user={user} view={view} onNavigate={setView} onLogout={handleLogout} />
      <div className="flex-1 min-w-0">
        <div className="pt-4">
          <CommandBar
            query={query}
            onQueryChange={setQuery}
            onAddClick={() => setAddOpen(true)}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        </div>
        <main className="px-4 sm:px-6 lg:px-10 py-6 sm:py-8 max-w-5xl mx-auto">
          {view === "dashboard" && (
            <Dashboard
              data={data}
              userName={user.name}
              query={query}
              onNavigate={setView}
            />
          )}
          {view === "transactions" && (
            <Transactions
              transactions={data.transactions}
              onDelete={deleteTransaction}
              query={query}
            />
          )}
          {view === "pots" && (
            <PotsBudgets
              pots={data.pots}
              budgets={data.budgets}
              transactions={data.transactions}
              onDeletePot={deletePot}
              onAdjustPot={adjustPot}
              onAddBudget={addBudget}
              onDeleteBudget={deleteBudget}
            />
          )}
          {view === "bills" && (
            <Bills bills={data.bills} onDelete={deleteBill} />
          )}
        </main>
      </div>

      <AddModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAddTransaction={addTransaction}
        onAddPot={addPot}
        onAddBill={addBill}
      />
    </div>
  );
}
