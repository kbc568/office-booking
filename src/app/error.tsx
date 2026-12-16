"use client";

type Props = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: Props) {
  const message = error instanceof Error ? error.message : String(error);

  return (
    <main>
      <h1>문제가 생겼습니다.</h1>
      <p style={{ color: "crimson" }}>{message}</p>
      <button onClick={() => retry()}>다시 시도</button>
    </main>
  );
}
