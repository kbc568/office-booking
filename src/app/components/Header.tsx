import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions";
import { getCurrentUser } from "@/app/lib/data";

export function Header() {
  return (
    <header style={{ display: "flex", gap: 12, marginBottom: 16 }}>
      <Link href="/">예약 현황</Link>
      <Link href="/my">내 예약</Link>
      <Suspense fallback={<span>...</span>}>
        <UserMenu />
      </Suspense>
    </header>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return <Link href="/login">로그인</Link>;
  return (
    <form action={logout}>
      {user.email} <button type="submit">로그아웃</button>
    </form>
  );
}
