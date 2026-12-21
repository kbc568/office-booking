"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/app/types";
import { createClient } from "@/app/lib/supabase/server";
import { refresh } from "next/cache";
import { getCurrentUser } from "@/app/lib/data";
import { isPast, SLOTS, slotToIso } from "@/app/lib/time";

export async function login(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (error)
    return {
      message: "로그인하지 못했습니다. 이메일과 비밀번호를 확인하세요.",
    };
  redirect("/");
}

export async function demoLogin(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const who = formData.get("who") === "b" ? "b" : "a";
  const password =
    who === "a" ? process.env.DEMO_A_PASSWORD : process.env.DEMO_B_PASSWORD;

  if (!password) return { message: "데모 로그인이 준비되지 않았습니다." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: `demo-${who}@example.com`,
    password,
  });
  if (error) return { message: "데모 로그인에 실패했습니다." };
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

export async function reserve(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const date = String(formData.get("date"));
  const resourceId = Number(formData.get("resourceId"));
  const slot = Number(formData.get("slot"));
  const length = Number(formData.get("length"));

  // 화면을 거치지 않고 보낸 요청도 있을 수 있어 서버에서 다시 검사한다
  const valid =
    !Number.isNaN(Date.parse(`${date}T09:00:00+09:00`)) &&
    Number.isInteger(resourceId) &&
    Number.isInteger(slot) &&
    slot >= 0 &&
    [1, 2, 4].includes(length) &&
    slot + length <= SLOTS;
  if (!valid) return { message: "예약 정보가 올바르지 않습니다." };

  const startsAt = slotToIso(slot, date);
  if (isPast(startsAt)) return { message: "지난 시간은 예약할 수 없습니다." };

  const user = await getCurrentUser();
  if (!user) return { message: "로그인이 필요합니다." };

  const supabase = await createClient();
  const { error } = await supabase.from("reservations").insert({
    resource_id: resourceId,
    starts_at: startsAt,
    ends_at: slotToIso(slot + length, date),
  });

  if (error?.code === "23P01") {
    refresh(); // 남이 먼저 잡은 예약이 화면에 보이게
    return {
      message: "방금 다른 사람이 예약했습니다. 다른 시간을 골라 주세요.",
    };
  }

  if (error) return { message: "예약하지 못했습니다. 다시 시도해 주세요." };

  refresh();
  return { message: "" };
}

export async function cancel(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .delete()
    .eq("id", Number(formData.get("id")))
    .gt("starts_at", new Date().toISOString())
    .select("id");

  // 남의 예약이면 RLS가 막는데, 에러가 아니라 0건으로 끝난다 → 건수를 본다
  if (error || data.length === 0) return { message: "취소하지 못했습니다" };

  refresh();
  return { message: "" };
}
