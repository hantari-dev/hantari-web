"use client";

import { useActionState } from "react";
import { requestLogin } from "@/lib/admin/actions";
import type { LoginState } from "@/lib/admin/shared";
import { field, primary } from "../styles";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestLogin, { status: "idle" });

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-lg bg-[#E3F1E8] px-4 py-3 text-[#145C38]">
        If {state.email} has access, a sign-in link is on its way. It works once, for 15 minutes.
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Your email
        <input name="email" type="email" autoComplete="email" required className={field} />
      </label>
      {state.status === "error" && <p role="alert" className="text-sm text-[#A3261C]">{state.message}</p>}
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
