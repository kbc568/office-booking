"use client";

import { useActionState } from "react";
import { cancel } from "@/app/actions";
import styles from "./Timeline.module.css";

type Props = { id: number; gridColumn?: string; label?: string };

export function CancelButton({ id, gridColumn, label = "내 예약" }: Props) {
  const [state, formAction, pending] = useActionState(cancel, { message: "" });

  return (
    <form
      action={formAction}
      className={styles.cancelForm}
      style={{ gridColumn }}
      onSubmit={(e) => {
        if (!window.confirm("이 예약을 취소할까요?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className={gridColumn ? styles.mine : "btn"}
        disabled={pending}
      >
        {pending ? "취소 중..." : state.message || label}
      </button>
    </form>
  );
}
