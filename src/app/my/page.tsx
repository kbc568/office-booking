import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CancelButton } from "@/app/components/CancelButton";
import {
  getCurrentUser,
  getMyReservations,
  getResources,
} from "@/app/lib/data";
import { formatRange, isPast } from "@/app/lib/time";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "내 예약" };

export default function MyPage() {
  return (
    <main>
      <h1>내 예약</h1>
      <Suspense fallback={<p className="sub">내 예약을 불러오는 중...</p>}>
        <MyReservations />
      </Suspense>
    </main>
  );
}

async function MyReservations() {
  const user = await getCurrentUser();
  if (!user)
    return (
      <p className={styles.empty}>
        <Link href="/login" className="link">
          로그인
        </Link>
        하면 내 예약이 보입니다.
      </p>
    );

  const [resources, reservations] = await Promise.all([
    getResources(),
    getMyReservations(user.id),
  ]);
  if (reservations.length === 0)
    return <p className={styles.empty}>앞으로의 예약이 없습니다.</p>;

  const names = new Map(resources.map((r) => [r.id, r.name]));
  return (
    <ul className={styles.list}>
      {reservations.map((v) => (
        <li key={v.id} className={styles.item}>
          <div>
            <strong>{names.get(v.resource_id)}</strong>
            <p className="sub">{formatRange(v.starts_at, v.ends_at)}</p>
          </div>
          {isPast(v.starts_at) ? (
            <span className="sub">이용 중</span>
          ) : (
            <CancelButton
              id={v.id}
              name={names.get(v.resource_id) ?? ""}
              when={formatRange(v.starts_at, v.ends_at)}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
