export const OPEN = 9;
export const CLOSE = 18;
export const SLOTS = (CLOSE - OPEN) * 2; // 30분 칸 18개

export function todayKst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(
    new Date(),
  );
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// 시각 → 그리드 세로줄 번호 (1번 칸은 이름이라 09:00이 2번)
export function toColumn(iso: string, date: string) {
  const open = new Date(`${date}T09:00:00+09:00`).getTime();
  const slot = Math.round((new Date(iso).getTime() - open) / (30 * 60 * 1000));
  return Math.min(Math.max(slot, 0), SLOTS) + 2;
}

// 칸 번호 → 화면에 보일 시각 (0 → "09:00", 1 → "09:30")
export function slotLabel(slot: number) {
  const minutes = OPEN * 60 + slot * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

// 칸 번호 → DB에 넣을 시각
export function slotToIso(slot: number, date: string) {
  const open = new Date(`${date}T09:00:00+09:00`).getTime();
  return new Date(open + slot * 30 * 60 * 1000).toISOString();
}

export function isPast(iso: string) {
  return new Date(iso).getTime() < Date.now();
}

// 예약할 수 있는 칸과, 거기서부터 이어서 비어 있는 칸 수(최대 4칸 = 2시간)
export function getFreeSlots(
  reservations: { starts_at: string; ends_at: string }[],
  date: string,
) {
  const taken = new Set<number>();
  for (const v of reservations) {
    for (
      let s = toColumn(v.starts_at, date);
      s < toColumn(v.ends_at, date);
      s++
    ) {
      taken.add(s - 2);
    }
  }
  const free: { slot: number; max: number }[] = [];
  for (let slot = 0; slot < SLOTS; slot++) {
    if (taken.has(slot) || isPast(slotToIso(slot, date))) continue;
    let max = 1;
    while (max < 4 && slot + max < SLOTS && !taken.has(slot + max)) max++;
    free.push({ slot, max });
  }
  return free;
}

const dayFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  weekday: "short",
});

const timeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDay(date: string) {
  return dayFormat.format(new Date(`${date}T00:00:00+09:00`));
}

export function formatRange(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  return `${dayFormat.format(start)} ${timeFormat.format(start)}~${timeFormat.format(new Date(endsAt))}`;
}

export function isWeekend(date: string) {
  const dow = new Date(`${date}T00:00:00Z`).getUTCDay();

  return dow === 0 || dow === 6;
}
