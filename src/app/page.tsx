import { Suspense } from "react";
import { Timeline } from "@/app/components/Timeline";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main>
      <h1>비품·회의실 예약</h1>
      <Suspense fallback={<p>예약 현황을 불러오는 중...</p>}>
        <Timeline searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
