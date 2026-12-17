"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, { message: "" });
  return (
    <form
      action={formAction}
      style={{ display: "grid", gap: 8, maxWidth: 320 }}
    >
      <label>
        이메일 <input name="email" type="email" required />
      </label>
      <label>
        비밀번호 <input name="password" type="password" required />
      </label>
      <button type="submit" disabled={pending}>
        로그인
      </button>
      {state.message && <p>{state.message}</p>}
    </form>
  );
}
