"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, { message: "" });
  return (
    <form action={formAction} style={{ display: "grid", gap: 16 }}>
      <label className="field">
        이메일
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        비밀번호
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state.message && (
        <p role="alert" className="error">
          {state.message}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "로그인 중..." : "로그인"}
      </button>
    </form>
  );
}
