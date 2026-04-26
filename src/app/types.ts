export interface User {
  id: string;
  name: string;
  email: string;
}

export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface Pot {
  id: string;
  name: string;
  target: number;
  saved: number;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface RecurringBill {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  category: string;
}

export interface AppData {
  transactions: Transaction[];
  pots: Pot[];
  budgets: Budget[];
  bills: RecurringBill[];
}

export type View = "dashboard" | "transactions" | "pots" | "bills";

export type Theme = "light" | "night";

export type AddKind = "transaction" | "pot" | "bill";
