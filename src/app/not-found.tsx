import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>없는 페이지 입니다.</h1>
      <br />
      <Link href="/">처음으로</Link>
    </main>
  );
}
