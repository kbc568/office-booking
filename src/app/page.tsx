import { Suspense } from "react";
import { Timeline } from "@/app/components/Timeline";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main>
      <h1>예약 현황</h1>
      <p className="sub">
        빈 시간을 누르면 예약하고, 내 예약을 누르면 취소할 수 있습니다.
      </p>
      <Suspense fallback={<p className="sub">예약 현황을 불러오는 중...</p>}>
        <Timeline searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
