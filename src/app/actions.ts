"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/app/types";
import { createClient } from "@/app/lib/supabase/server";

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

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
