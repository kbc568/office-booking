import { getResources } from "@/app/lib/data";

export default async function Home() {
  const resources = await getResources();
  return (
    <main>
      <h1>비품·회의실 예약</h1>
      <ul>
        {resources.map((r) => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </main>
  );
}
