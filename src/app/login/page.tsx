import type { Metadata } from "next";
import { LoginForm } from "@/app/components/LoginForm";
import styles from "./page.module.css";
import { DemoLogin } from "@/app/components/DemoLogin";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <main className={styles.card}>
      <div>
        <h1>로그인</h1>
        <p className="sub">가입 없이 데모 계정으로 써 볼 수 있습니다.</p>
      </div>
      <DemoLogin />
      <details>
        {/* <p className="sub">데모 계정: demo-a@example.com</p> */}
        <summary className={styles.summary}></summary>
        <LoginForm />
      </details>
    </main>
  );
}
