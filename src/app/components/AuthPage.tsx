import { useState } from "react";
import type { User } from "../types";
import { ArrowRight, Lock, Mail, User as UserIcon } from "lucide-react";
import {
  firstError,
  validateEmail,
  validateName,
  validatePassword,
} from "../validation";
import {
  createAccount,
  findAccountByEmail,
  verifyAccount,
} from "../storage";

interface AuthPageProps {
  onAuth: (user: User) => void;
}

type Mode = "login" | "signup";

const HERO_IMG =
  "https://images.unsplash.com/photo-1756259291906-873f00c0866d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200";
const ACCENT_IMG =
  "https://images.unsplash.com/photo-1709625862266-014ef072fd93?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600";

export function AuthPage({ onAuth }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    const baseError =
      mode === "signup"
        ? firstError(
            validateName(name),
            validateEmail(email),
            validatePassword(password),
          )
        : firstError(validateEmail(email), validatePassword(password));

    if (baseError) {
      setError(baseError);
      return;
    }

    if (mode === "signup") {
      if (findAccountByEmail(email)) {
        setError("An account with that email already exists.");
        return;
      }
      const acc = createAccount(name, email, password);
      onAuth({ id: acc.id, name: acc.name, email: acc.email });
      return;
    }

    const acc = verifyAccount(email, password);
    if (!acc) {
      setError("Invalid email or password.");
      return;
    }
    onAuth({ id: acc.id, name: acc.name, email: acc.email });
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col lg:flex-row"
      style={{ background: "var(--fos-bg)" }}
    >
      {/* LEFT — Intro */}
      <section
        className="relative overflow-hidden lg:w-1/2 h-72 sm:h-80 lg:h-auto lg:min-h-screen flex flex-col justify-between p-8 lg:p-14"
        style={{ background: "#0a0a0a", color: "#ffffff" }}
      >
        {/* Background image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${HERO_IMG})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "grayscale(100%) brightness(0.45)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.75) 100%)",
          }}
        />

        {/* Floating accent image */}
        <div className="hidden lg:block absolute right-10 bottom-24 w-44 h-56 rounded-xl overflow-hidden fos-fade-up"
          style={{
            border: "1px solid rgba(255,255,255,0.15)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
            transform: "rotate(4deg)",
          }}
        >
          <img
            src={ACCENT_IMG}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: "grayscale(100%)" }}
          />
        </div>

        <div className="relative z-10" />

        <div className="relative z-10 fos-fade-up">
          <div
            className="text-xs uppercase tracking-[0.3em]"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            Welcome to
          </div>
          <h1
            className="mt-3"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            FINANCE_OS
          </h1>
          <p
            className="mt-4 max-w-sm"
            style={{ color: "rgba(255,255,255,0.75)", fontSize: "1.05rem" }}
          >
            Take control of your capital.
          </p>
        </div>

        <div className="relative z-10" />
      </section>

      {/* RIGHT — Form */}
      <section className="lg:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md fos-fade-up">
          <div className="flex items-center justify-between mb-8 sm:mb-10">
            <div className="fos-label">
              {mode === "login" ? "Sign In" : "Register"}
            </div>
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError("");
              }}
              className="text-sm transition-colors"
              style={{ color: "var(--fos-text-muted)" }}
              onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.currentTarget.style.color = "var(--fos-text)";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.currentTarget.style.color = "var(--fos-text-muted)";
              }}
            >
              {mode === "login" ? "Create account →" : "Have an account? Sign in"}
            </button>
          </div>

          <h2
            style={{
              color: "var(--fos-text)",
              fontSize: "clamp(1.5rem, 4vw, 2rem)",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {mode === "login" ? "Welcome back." : "Create account."}
          </h2>
          <p className="mt-2" style={{ color: "var(--fos-text-muted)" }}>
            {mode === "login"
              ? "Sign in to access your dashboard."
              : "Open a new ledger in seconds."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            {mode === "signup" && (
              <Field
                label="Name"
                icon={<UserIcon size={16} />}
                value={name}
                onChange={setName}
                placeholder="Jane Doe"
                type="text"
              />
            )}
            <Field
              label="Email"
              icon={<Mail size={16} />}
              value={email}
              onChange={setEmail}
              placeholder="you@email.com"
              type="email"
            />
            <Field
              label="Password"
              icon={<Lock size={16} />}
              value={password}
              onChange={setPassword}
              placeholder="At least 6 characters"
              type="password"
            />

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

            <button type="submit" className="fos-btn w-full mt-2">
              <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

interface FieldProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type: "text" | "email" | "password";
}

function Field({ label, icon, value, onChange, placeholder, type }: FieldProps) {
  return (
    <label className="block">
      <span className="fos-label block mb-1.5">{label}</span>
      <div
        className="flex items-center rounded-lg transition-colors"
        style={{
          border: "1px solid var(--fos-border)",
          background: "var(--fos-surface)",
        }}
      >
        <span className="px-3" style={{ color: "var(--fos-text-subtle)" }}>
          {icon}
        </span>
        <input
          type={type}
          value={value}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent py-3 pr-3 focus:outline-none"
          style={{ color: "var(--fos-text)" }}
        />
      </div>
    </label>
  );
}
