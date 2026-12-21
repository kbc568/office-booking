import Link from "next/link";
import { connection } from "next/server";
import { getCurrentUser, getReservations, getResources } from "@/app/lib/data";
import {
  addDays,
  CLOSE,
  formatDay,
  getFreeSlots,
  isPast,
  OPEN,
  toColumn,
  todayKst,
  isWeekend,
  formatRange,
} from "@/app/lib/time";
import { CancelButton } from "./CancelButton";
import { SlotButtons } from "./SlotButtons";
import styles from "./Timeline.module.css";

const HOURS = Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i);

export async function Timeline({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  await connection(); // 오늘 날짜는 미리 그려 두면 안 되므로 실제 요청 때 정한다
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
      <div className={styles.toolbar}>
        <nav className={styles.days} aria-label="날짜 이동">
          <Link
            className="btn"
            href={`/?date=${addDays(date, -1)}`}
            aria-label="이전 날"
          >
            ‹
          </Link>
          <strong
            className={`${styles.date} ${isWeekend(date) ? styles.weekend : ""}`}
          >
            {formatDay(date)}
          </strong>
          <Link
            className="btn"
            href={`/?date=${addDays(date, 1)}`}
            aria-label="다음 날"
          >
            ›
          </Link>
          <Link className="btn" href="/">
            오늘
          </Link>
        </nav>
        <div className={styles.legend}>
          <span>예약 가능</span>
          <span className={styles.legendMine}>내 예약</span>
          <span className={styles.legendOther}>예약됨</span>
        </div>
      </div>
      {!user && (
        <p className={styles.notice}>
          <Link href="/login" className="link">
            로그인
          </Link>
          하면 예약 현황을 보고 예약할 수 있습니다.
        </p>
      )}
      <div className={styles.board}>
        <div className={`${styles.row} ${styles.head}`}>
          <span className={styles.name} />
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
              <span className={styles.track} />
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
                      name={r.name}
                      when={formatRange(v.starts_at, v.ends_at)}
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
