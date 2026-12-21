"use client";

import { useActionState, useRef } from "react";
import { cancel } from "@/app/actions";
import styles from "./Timeline.module.css";

type Props = {
  id: number;
  name: string;
  when: string;
  gridColumn?: string;
};

export function CancelButton({ id, name, when, gridColumn }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [state, formAction, pending] = useActionState(cancel, { message: "" });

  return (
    <div className={styles.cancelBox} style={{ gridColumn }}>
      <button
        type="button"
        className={gridColumn ? styles.mine : "btn"}
        aria-label={`${name} ${when} 예약 취소`}
        onClick={() => {
          dialogRef.current?.showModal();
        }}
      >
        {gridColumn ? "내 예약" : "취소"}
      </button>

      <dialog ref={dialogRef} className={styles.dialog}>
        <form action={formAction} className={styles.form}>
          <div>
            <h2>예약을 취소할까요?</h2>
            <p className="sub">
              {name} · {when}
            </p>
          </div>
          <input type="hidden" name="id" value={id} />
          {state.message && (
            <p role="alert" className="error">
              {state.message}
            </p>
          )}
          <div className={styles.actions}>
            <button
              type="button"
              className="btn"
              onClick={() => dialogRef.current?.close()}
            >
              닫기
            </button>
            <button type="submit" className="btn btn-danger" disabled={pending}>
              {pending ? "취소 중..." : "예약 취소"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

// <form
//   action={formAction}
//   className={styles.cancelForm}
//   style={{ gridColumn }}
//   onSubmit={(e) => {
//     if (!window.confirm("이 예약을 취소할까요?")) e.preventDefault();
//   }}
// >
//   <input type="hidden" name="id" value={id} />
//   <button
//     type="submit"
//     className={gridColumn ? styles.mine : "btn"}
//     disabled={pending}
//   >
//     {pending ? "취소 중..." : state.message || label}
//   </button>
// </form>
