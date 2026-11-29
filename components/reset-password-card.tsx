"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";

export function ResetPasswordCard() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    if (password.length < 6) {
      setMessage("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("As senhas não conferem.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !result?.ok) {
        throw new Error(result?.error || "Não foi possível alterar a senha.");
      }

      setSuccess(true);
      setMessage("Senha alterada com sucesso. Você já pode acessar sua conta com a nova senha.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível alterar a senha.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full rounded-[1.8rem] border border-linha-forte bg-white/95 p-5 shadow-[0_22px_65px_rgba(75,35,47,.11)] sm:p-6 xl:p-7">
      <h1 className="font-display text-2xl font-bold leading-[1.08] text-tinta sm:text-[28px]">
        Criar nova senha
      </h1>
      <p className="mt-2 text-sm leading-6 text-tinta-suave">
        Escolha uma nova senha para acessar sua conta na Convidata.
      </p>

      {!success ? (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <label className="block min-w-0">
            <span className="text-[13px] font-bold text-tinta-media">Nova senha</span>
            <div className="mt-1.5 flex min-h-11 items-center gap-2 rounded-xl border border-linha-forte bg-white px-3 focus-within:border-vinho-claro focus-within:ring-2 focus-within:ring-vinho-claro/15">
              <LockKeyhole className="size-4 shrink-0 text-tinta-suave" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
                autoComplete="new-password"
                className="min-w-0 flex-1 bg-transparent outline-none"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="grid size-8 place-items-center rounded-full text-tinta-suave hover:bg-rosado"
                aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </label>

          <label className="block min-w-0">
            <span className="text-[13px] font-bold text-tinta-media">Confirmar nova senha</span>
            <div className="mt-1.5 flex min-h-11 items-center gap-2 rounded-xl border border-linha-forte bg-white px-3 focus-within:border-vinho-claro focus-within:ring-2 focus-within:ring-vinho-claro/15">
              <LockKeyhole className="size-4 shrink-0 text-tinta-suave" />
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={6}
                required
                autoComplete="new-password"
                className="min-w-0 flex-1 bg-transparent outline-none"
                placeholder="Repita a nova senha"
              />
            </div>
          </label>

          <button
            disabled={busy}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-vinho font-bold text-white transition hover:bg-vinho-escuro disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            Salvar nova senha
          </button>
        </form>
      ) : (
        <a
          href="/entrar"
          className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-vinho font-bold text-white"
        >
          Ir para entrar
        </a>
      )}

      {message && (
        <p className="mt-3 rounded-xl bg-papel-claro px-4 py-3 text-sm leading-5 text-[#77543c]">
          {message}
        </p>
      )}
    </div>
  );
}
