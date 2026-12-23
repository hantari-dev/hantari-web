"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { keepValues } from "@/components/keepValues";
import { requestPasswordLink, setPassword, signIn } from "@/lib/admin/actions";
import { MIN_PASSWORD, type FormState } from "@/lib/admin/shared";
import { field } from "./styles";

const idle: FormState = { status: "idle" };
const big = `${field} h-12`;
const label = "flex flex-col gap-1.5 text-sm font-medium";
const button = "h-12 rounded-lg bg-ink font-medium text-paper transition-opacity hover:opacity-85 disabled:opacity-60";
const link = "text-sm text-signal underline underline-offset-2";

function Problem({ state }: { state: FormState }) {
  if (state.status !== "error") return null;
  return <p role="alert" className="rounded-lg bg-[#FBE9E7] px-3.5 py-2.5 text-sm text-[#8C1D14]">{state.message}</p>;
}

function PasswordField({ name, text, autoComplete, hint }: { name: string; text: string; autoComplete: string; hint?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">{text}</label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          required
          maxLength={200}
          aria-describedby={hint ? `${name}-hint` : undefined}
          className={`${big} pr-[72px]`}
        />
        <button
          type="button"
          aria-pressed={shown}
          aria-label="Show password"
          onClick={() => setShown((v) => !v)}
          className="absolute inset-y-1 right-1 rounded-md px-3 text-sm font-medium text-graphite hover:text-ink"
        >
          {shown ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p id={`${name}-hint`} className="text-[13px] text-graphite">{hint}</p>}
    </div>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, idle);
  return (
    <form onSubmit={keepValues(action)} className="flex flex-col gap-5">
      <label className={label}>
        Email
        <input name="email" type="email" autoComplete="username" required maxLength={200} className={big} />
      </label>
      <PasswordField name="password" text="Password" autoComplete="current-password" />
      <Problem state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Signing in…" : "Sign in"}</button>
      <Link href="/admin/forgot" className={`${link} self-start`}>First time here, or forgot your password?</Link>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordLink, idle);
  if (state.status === "sent") {
    return (
      <div className="flex flex-col gap-5">
        <p role="status" className="rounded-lg bg-[#E3F1E8] px-4 py-3 text-[#145C38]">
          If {state.email} has access, a link is on its way. It works once, for 15 minutes.
        </p>
        <Link href="/admin/login" className={`${link} self-start`}>Back to sign in</Link>
      </div>
    );
  }
  return (
    <form onSubmit={keepValues(action)} className="flex flex-col gap-5">
      <label className={label}>
        Email
        <input name="email" type="email" autoComplete="username" required maxLength={200} className={big} />
      </label>
      <Problem state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Sending…" : "Email me a link"}</button>
      <Link href="/admin/login" className={`${link} self-start`}>Back to sign in</Link>
    </form>
  );
}

export function PasswordForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, idle);
  return (
    <form onSubmit={keepValues(action)} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      {/* Lets password managers save the password with the right account */}
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <PasswordField name="password" text="New password" autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters. A few unrelated words work well.`} />
      <PasswordField name="repeat" text="Repeat it" autoComplete="new-password" />
      <Problem state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Saving…" : "Save and sign in"}</button>
    </form>
  );
}
