import type { AppData, Theme, User } from "./types";

const USER_KEY = "ft_user";
const DATA_PREFIX = "ft_data_";
const THEME_KEY = "ft_theme";

export const loadTheme = (): Theme => {
  const v = localStorage.getItem(THEME_KEY);
  return v === "night" ? "night" : "light";
};

export const saveTheme = (theme: Theme): void => {
  localStorage.setItem(THEME_KEY, theme);
};

export const loadUser = (): User | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export const saveUser = (user: User): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearUser = (): void => {
  localStorage.removeItem(USER_KEY);
};

const emptyData: AppData = {
  transactions: [],
  pots: [],
  budgets: [],
  bills: [],
};

const dataKey = (userId: string): string => `${DATA_PREFIX}${userId}`;

export const loadData = (userId: string): AppData => {
  try {
    const raw = localStorage.getItem(dataKey(userId));
    if (!raw) return emptyData;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      transactions: parsed.transactions ?? [],
      pots: parsed.pots ?? [],
      budgets: parsed.budgets ?? [],
      bills: parsed.bills ?? [],
    };
  } catch {
    return emptyData;
  }
};

export const saveData = (userId: string, data: AppData): void => {
  localStorage.setItem(dataKey(userId), JSON.stringify(data));
};

const ACCOUNTS_KEY = "ft_accounts";

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
}

const loadAccounts = (): StoredAccount[] => {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
};

const saveAccounts = (accounts: StoredAccount[]): void => {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const findAccountByEmail = (email: string): StoredAccount | undefined =>
  loadAccounts().find((a) => a.email.toLowerCase() === email.trim().toLowerCase());

export const createAccount = (
  name: string,
  email: string,
  password: string,
): StoredAccount => {
  const accounts = loadAccounts();
  const account: StoredAccount = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: email.trim(),
    password,
  };
  accounts.push(account);
  saveAccounts(accounts);
  return account;
};

export const verifyAccount = (
  email: string,
  password: string,
): StoredAccount | null => {
  const acc = findAccountByEmail(email);
  if (!acc) return null;
  if (acc.password !== password) return null;
  return acc;
};
