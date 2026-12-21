"use client";

import { useActionState } from "react";
import { demoLogin } from "@/app/actions";

export function DemoLogin() {
  const [state, formAction, pending] = useActionState(demoLogin, {
    message: "",
  });
  return (
    <form action={formAction} style={{ display: "grid", gap: 8 }}>
      <button
        type="submit"
        name="who"
        value="a"
        className="btn btn-primary"
        disabled={pending}
      >
        {pending ? "로그인중" : "직원 A로 둘러보기"}
      </button>

      <button
        type="submit"
        name="who"
        value="b"
        className="btn btn-primary"
        disabled={pending}
      >
        {pending ? "로그인중" : "직원 B로 둘러보기"}
      </button>

      {state.message && (
        <p role="alert" className="error">
          {state.message}
        </p>
      )}
    </form>
  );
}
