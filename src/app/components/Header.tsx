import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions";
import { getCurrentUser } from "@/app/lib/data";
import styles from "./Header.module.css";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`conatainer ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          오피스 예약
        </Link>
        <NavLinks />
        <div className={styles.right}>
          <ThemeToggle />
          <Suspense>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user)
    return (
      <div className={styles.user}>
        <Link className="btn btn-primary" href="/login">
          로그인
        </Link>
      </div>
    );
  return (
    <form action={logout} className={styles.user}>
      <span>{user.email}</span>
      <button type="submit" className="btn">
        로그아웃
      </button>
    </form>
  );
}
