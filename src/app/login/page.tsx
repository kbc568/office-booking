import type { Metadata } from "next";
import { LoginForm } from "@/app/components/LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <main className={styles.card}>
      <div>
        <h1>로그인</h1>
        <p className="sub">데모 계정: demo-a@example.com</p>
      </div>
      <LoginForm />
    </main>
  );
}
