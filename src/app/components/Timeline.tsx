import Link from "next/link";
import { getCurrentUser, getReservations, getResources } from "@/app/lib/data";
import {
  addDays,
  CLOSE,
  getFreeSlots,
  isPast,
  OPEN,
  toColumn,
  todayKst,
} from "@/app/lib/time";
import { CancelButton } from "./CancelButton";
import { SlotButtons } from "./SlotButtons";
import styles from "./Timeline.module.css";

const HOURS = Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i);

export async function Timeline({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const { date: raw } = await searchParams;
  const date =
    typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? raw
      : todayKst();
  const [resources, reservations, user] = await Promise.all([
    getResources(),
    getReservations(date),
    getCurrentUser(),
  ]);

  return (
    <>
      <nav className={styles.nav}>
        <Link href={`/?date=${addDays(date, -1)}`}>이전</Link>
        <strong>{date}</strong>
        <Link href={`/?date=${addDays(date, 1)}`}>다음</Link>
      </nav>
      {!user && <p>로그인하면 예약 현황이 보입니다.</p>}
      <div className={styles.board}>
        <div className={styles.row}>
          {HOURS.map((h, i) => (
            <span
              key={h}
              className={styles.hour}
              style={{ gridColumn: `${i * 2 + 2} / span 2` }}
            >
              {h}시
            </span>
          ))}
        </div>
        {resources.map((r) => {
          const booked = reservations.filter((v) => v.resource_id === r.id);
          return (
            <div key={r.id} className={styles.row}>
              <span className={styles.name}>{r.name}</span>
              {user && (
                <SlotButtons
                  resource={r}
                  date={date}
                  freeSlots={getFreeSlots(booked, date)}
                />
              )}
              {booked.map((v) => {
                const mine = v.user_id === user?.id;
                const gridColumn = `${toColumn(v.starts_at, date)} / ${toColumn(v.ends_at, date)}`;
                if (mine && !isPast(v.starts_at))
                  return (
                    <CancelButton
                      key={v.id}
                      id={v.id}
                      gridColumn={gridColumn}
                    />
                  );
                return (
                  <span
                    key={v.id}
                    className={mine ? styles.mine : styles.other}
                    style={{ gridColumn }}
                  >
                    {mine ? "내 예약" : "예약됨"}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}
