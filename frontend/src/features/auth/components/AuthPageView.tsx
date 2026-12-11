"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { authApi } from "../api/auth.api";
import { useActiveUser } from "../hooks/useActiveUser";
import { UserAvatarBadge } from "./UserAvatarBadge";

type AuthMode = "login" | "signup";

export function AuthPageView({
  initialMode = "login",
}: {
  initialMode?: AuthMode;
}) {
  const router = useRouter();
  const { users, authenticateUser, switchUser } = useActiveUser();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleModeChange(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "signup") {
        const { user } = await authApi.register({ name, email, password });
        authenticateUser(user);
        toast.success(`Welcome to Ajaia Docs, ${user.name}!`);
      } else {
        const { user } = await authApi.login({ email, password });
        authenticateUser(user);
        toast.success(`Signed in as ${user.name}`);
      }
      router.push("/dashboard");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Authentication failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  function handleQuickDemoLogin(userId: string) {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    switchUser(target);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Brand & Showcase Panel */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white lg:w-[46%] p-8 sm:p-12 flex flex-col justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              Ajaia Docs
            </span>
          </Link>

          <div className="mt-10 sm:mt-14 max-w-md">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-50 backdrop-blur-xs border border-white/15">
              <Sparkles className="h-3.5 w-3.5" />
              Collaborative Workspace
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Write, import, and collaborate without friction.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-blue-100/90 leading-relaxed">
              A clean Google Docs-inspired editor backed by Neon Postgres and
              Neon Object Storage.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-blue-50">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>Rich-text TipTap editing with 1s auto-save</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>Import .txt, .md, .doc &amp; .docx files to Neon Object Storage</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>Granular document sharing &amp; access control</span>
              </li>
            </ul>
          </div>
        </div>

        {/* One-Click Demo Accounts */}
        {users.length > 0 && (
          <div className="relative z-10 mt-10 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                Quick Demo Access
              </span>
              <span className="text-[11px] text-blue-200">
                Password: <code className="font-mono">password123</code>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {users.slice(0, 3).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickDemoLogin(u.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/15 px-2.5 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  <UserAvatarBadge user={u} size="xs" />
                  <span>{u.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-sm">
            {/* Pill Mode Switcher */}
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-6">
              <button
                type="button"
                onClick={() => handleModeChange("login")}
                className={`rounded-lg py-2 text-sm font-medium transition-all cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("signup")}
                className={`rounded-lg py-2 text-sm font-medium transition-all cursor-pointer ${
                  mode === "signup"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                {mode === "login"
                  ? "Welcome back"
                  : "Create your account"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {mode === "login"
                  ? "Sign in to access your documents and shared workspace."
                  : "Join Ajaia Docs to create, import, and share documents."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "signup" ? 6 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signup"
                        ? "At least 6 characters"
                        : "Enter your password"
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && <ErrorBanner message={error} />}

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm"
              >
                {submitting
                  ? mode === "login"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
              {mode === "login" ? (
                <>
                  New to Ajaia Docs?{" "}
                  <button
                    type="button"
                    onClick={() => handleModeChange("signup")}
                    className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => handleModeChange("login")}
                    className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
