import { createClient } from "@supabase/supabase-js";

const {
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
} = process.env;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const guest = createClient(url, key, options); // 로그인 안 함
const a = createClient(url, key, options);
const b = createClient(url, key, options);

async function login(client, email, password) {
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data.user.id;
}
function show(label, { data, error }) {
  console.log(
    label,
    "→",
    error ? `에러: ${error.message}` : `${data.length}건`,
  );
  return data?.[0]?.id ?? -1;
}
const slot = (resource_id, from, to) => ({
  resource_id,
  starts_at: `2026-12-21T${from}:00+09:00`,
  ends_at: `2026-12-21T${to}:00+09:00`,
});

const aId = await login(a, "demo-a@example.com", process.env.DEMO_A_PASSWORD);
const bId = await login(b, "demo-b@example.com", process.env.DEMO_B_PASSWORD);
const A = () => a.from("reservations");
const B = () => b.from("reservations");

// 몇 번을 돌려도 같은 상태에서 시작하게, 각자 자기 예약을 먼저 지운다
await A().delete().eq("user_id", aId);
await B().delete().eq("user_id", bId);

show("방문자: 자원 조회", await guest.from("resources").select());
const aRow = show(
  "A: 예약 2개 만들기",
  await A()
    .insert([slot(1, "10:00", "11:00"), slot(2, "13:00", "14:00")])
    .select(),
);
const bRow = show(
  "B: 예약 1개 만들기",
  await B()
    .insert(slot(1, "15:00", "16:00"))
    .select(),
);

show("㉠ 방문자: 예약 조회", await guest.from("reservations").select());
show("㉡ A: 예약 조회", await A().select());
show("㉢ A: B의 예약 삭제", await A().delete().eq("id", bRow).select());
show(
  "㉣ A: B의 id로 예약",
  await A()
    .insert({ ...slot(1, "17:00", "18:00"), user_id: bId })
    .select(),
);
show(
  "㉤ A: 자기 예약 수정",
  await A()
    .update({ ends_at: "2026-12-21T11:30:00+09:00" })
    .eq("id", aRow)
    .select(),
);
