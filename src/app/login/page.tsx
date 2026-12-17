// 8. src/app/login/page.tsx
import { LoginForm } from "@/app/components/LoginForm";

export default function LoginPage() {
  return (
    <main>
      <h1>로그인</h1>
      <p>데모 계정: demo-a@example.com</p>
      <LoginForm />
    </main>
  );
}
