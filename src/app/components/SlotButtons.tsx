"use client";

import { useActionState, useRef, useState } from "react";
import { reserve } from "@/app/actions";
import { formatDay, slotLabel } from "@/app/lib/time";
import type { FormState, Resource } from "@/app/types";
import styles from "./Timeline.module.css";

type FreeSlot = { slot: number; max: number };
type Props = { resource: Resource; date: string; freeSlots: FreeSlot[] };

const LENGTHS = [
  { value: 1, label: "30분" },
  { value: 2, label: "1시간" },
  { value: 4, label: "2시간" },
];

export function SlotButtons({ resource, date, freeSlots }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<FreeSlot | null>(null);

  function open(free: FreeSlot) {
    setSelected(free);
    dialogRef.current?.showModal();
  }

  return (
    <>
      {freeSlots.map((free) => (
        <button
          key={free.slot}
          type="button"
          className={styles.slot}
          style={{ gridColumn: free.slot + 2 }}
          aria-label={`${resource.name} ${slotLabel(free.slot)} 예약하기`}
          onClick={() => open(free)}
        />
      ))}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <ReserveForm
            resource={resource}
            date={date}
            selected={selected}
            onClose={() => dialogRef.current?.close()}
          />
        )}
      </dialog>
    </>
  );
}

type FormProps = {
  resource: Resource;
  date: string;
  selected: FreeSlot;
  onClose: () => void;
};

function ReserveForm({ resource, date, selected, onClose }: FormProps) {
  const [state, formAction, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await reserve(prev, formData);
      if (!result.message) onClose();
      return result;
    },
    { message: "" },
  );

  const [length, setLength] = useState(1);

  return (
    <form action={formAction} className={styles.form}>
      <div>
        <h2>{resource.name}</h2>
        <p className="sub">
          {formatDay(date)} {slotLabel(selected.slot)}~
          {slotLabel(selected.slot + length)}
        </p>
      </div>
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="resourceId" value={resource.id} />
      <input type="hidden" name="slot" value={selected.slot} />
      <input type="hidden" name="length" value={length} />
      <div className={styles.lengths} role="group" aria-label="이용 시간">
        {LENGTHS.map((l) => (
          <button
            key={l.value}
            type="button"
            className="btn"
            aria-pressed={length === l.value}
            disabled={l.value > selected.max}
            onClick={() => setLength(l.value)}
          >
            {l.label}
          </button>
        ))}
      </div>
      {state.message && (
        <p role="alert" className="error">
          {state.message}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={onClose}>
          닫기
        </button>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "예약 중..." : "예약하기"}
        </button>
      </div>
    </form>
  );
}
