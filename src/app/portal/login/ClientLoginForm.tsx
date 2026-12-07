"use client";

import { useActionState } from "react";
import { loginClient, type FormState } from "../actions";

export function ClientLoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginClient, null);
  return (
    <form action={action} className="f">
      <label className="fld">
        <span>Email</span>
        <input type="email" name="email" autoComplete="email" required autoFocus />
      </label>
      <label className="fld">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      {state && !state.ok && <p className="msg err">{state.message}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
