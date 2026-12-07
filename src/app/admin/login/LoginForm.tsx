"use client";

import { useActionState } from "react";
import { loginAdmin, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAdmin, null);
  return (
    <form action={action} className="f">
      <label className="fld">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required autoFocus />
      </label>
      {state?.error && <p className="msg err">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
