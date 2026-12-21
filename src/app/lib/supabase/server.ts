import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// 이 요청을 보낸 사람의 Supabase 클라이언트
export async function createClient() {
  // Supabase는 토큰 만료를 볼 때 현재 시각을 쓴다 → 미리 그리지 말고 실제 요청 때 실행
  await connection();
  const store = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) =>
              store.set(name, value, options),
            );
          } catch {
            // 서버 컴포넌트는 쿠키를 쓸 수 없다. 그때는 proxy.ts가 대신한다
          }
        },
      },
    },
  );
}
