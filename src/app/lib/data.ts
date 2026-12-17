import { createClient as createPublicClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "./supabase/server";
import type { Reservation, Resource } from "@/app/types";

// 쿠키를 안 보는 클라이언트: 누가 봐도 같은 데이터 전용
const publicClient = createPublicClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export async function getResources(): Promise<Resource[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("resources");
  const { data, error } = await publicClient
    .from("resources")
    .select("id, name, kind")
    .order("id");
  if (error) throw new Error(`자원 조회 실패: ${error.message}`);
  return data;
}

// 보는 사람에 따라 결과가 다르다 → "use cache" 없음
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email ?? "" } : null;
}

export async function getReservations(date: string): Promise<Reservation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .select("id, resource_id, user_id, starts_at, ends_at")
    .lt("starts_at", `${date}T18:00:00+09:00`)
    .gt("ends_at", `${date}T09:00:00+09:00`);
  if (error) throw new Error(`예약 조회 실패: ${error.message}`);
  return data;
}

export async function getMyReservations(
  userId: string,
): Promise<Reservation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .select("id, resource_id, user_id, starts_at, ends_at")
    .eq("user_id", userId)
    .gt("ends_at", new Date().toISOString())
    .order("starts_at");

  if (error) throw new Error(`내 예약 조회 실패: ${error.message}`);
  return data;
}
