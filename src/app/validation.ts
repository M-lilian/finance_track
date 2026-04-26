export interface ValidationResult {
  ok: boolean;
  error: string;
}

export const ok: ValidationResult = { ok: true, error: "" };
export const fail = (error: string): ValidationResult => ({ ok: false, error });

export const isNonEmpty = (v: string): boolean => v.trim().length > 0;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (v: string): boolean => EMAIL_RE.test(v.trim());

export const validateName = (v: string): ValidationResult => {
  const t = v.trim();
  if (!t) return fail("Name is required.");
  if (t.length < 2) return fail("Name must be at least 2 characters.");
  if (t.length > 60) return fail("Name is too long.");
  return ok;
};

export const validateEmail = (v: string): ValidationResult => {
  const t = v.trim();
  if (!t) return fail("Email is required.");
  if (!isEmail(t)) return fail("Enter a valid email address.");
  return ok;
};

export const validatePassword = (v: string): ValidationResult => {
  if (!v) return fail("Password is required.");
  if (v.length < 6) return fail("Password must be at least 6 characters.");
  if (v.length > 100) return fail("Password is too long.");
  return ok;
};

export const parseAmount = (v: string): number => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};

export const validateAmount = (v: string): ValidationResult => {
  if (!v.trim()) return fail("Amount is required.");
  const n = parseAmount(v);
  if (!Number.isFinite(n)) return fail("Amount must be a number.");
  if (n <= 0) return fail("Amount must be greater than zero.");
  if (n > 1_000_000_000) return fail("Amount is too large.");
  return ok;
};

export const validateCategory = (v: string): ValidationResult => {
  const t = v.trim();
  if (!t) return fail("Category is required.");
  if (t.length > 40) return fail("Category is too long.");
  return ok;
};

export const validateLabel = (v: string, field: string): ValidationResult => {
  const t = v.trim();
  if (!t) return fail(`${field} is required.`);
  if (t.length > 60) return fail(`${field} is too long.`);
  return ok;
};

export const validateDate = (v: string): ValidationResult => {
  if (!v) return fail("Date is required.");
  const d = new Date(v);
  if (isNaN(d.getTime())) return fail("Enter a valid date.");
  return ok;
};

export const validateDay = (v: string): ValidationResult => {
  if (!v.trim()) return fail("Day is required.");
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return fail("Day must be a number.");
  if (n < 1 || n > 31) return fail("Day must be between 1 and 31.");
  return ok;
};

export const firstError = (...results: ValidationResult[]): string => {
  for (const r of results) if (!r.ok) return r.error;
  return "";
};
