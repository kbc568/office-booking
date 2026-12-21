
create table resources (
  id bigint generated always as identity primary key,
  name text not null,
  kind text not null check (kind in ('room', 'item'))
);
create table reservations (
  id bigint generated always as identity primary key,
  resource_id bigint not null references resources (id),
  user_id uuid not null default auth.uid() references auth.users (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  check (ends_at > starts_at)
);
alter table resources enable row level security;
alter table reservations enable row level security;

grant select on resources to anon, authenticated;
grant select, insert, update, delete on reservations to anon, authenticated;

insert into resources (name, kind) values
  ('회의실 A', 'room'), ('회의실 B', 'room'), ('노트북', 'item'), ('빔프로젝터', 'item');


-- =====================================================


create policy "자원은 누구나 보기" on resources
for select to anon, authenticated using (true);

create policy "로그인하면 모든 예약 보기" on reservations
for select to authenticated using (true);

create policy "내 예약만 만들기" on reservations
for insert to authenticated with check (user_id = auth.uid());

create policy "내 예약만 취소" on reservations
for delete to authenticated using (user_id = auth.uid());
-- update 정책은 일부러 없음



-- =====================================================
create extension if not exists btree_gist with schema extensions;

alter table reservations add constraint reservations_no_overlap
exclude using gist (
  resource_id with =,
  tstzrange(starts_at, ends_at) with &&
);


-- =====================================================

delete from public.reservations where true;

insert into public.reservations (resource_id, user_id, starts_at, ends_at)
select r.id, u.id,
  ((now() at time zone 'Asia/Seoul')::date + n + t.s) at time zone 'Asia/Seoul',
  ((now() at time zone 'Asia/Seoul')::date + n + t.e) at time zone 'Asia/Seoul'
from generate_series(0, 6) as n
cross join (values
  ('회의실 A',   'demo-a@example.com', time '10:00', time '11:00'),
  ('회의실 A',   'demo-b@example.com', time '14:00', time '16:00'),
  ('회의실 B',   'demo-b@example.com', time '09:30', time '10:30'),
  ('빔프로젝터', 'demo-a@example.com', time '15:00', time '15:30')
) as t (name, email, s, e)
join public.resources r on r.name = t.name
join auth.users u on u.email = t.email;


create extension if not exists pg_cron;

select cron.schedule('reset-demo', '0 15 * * *', $$
  -- 여기에 8번 SQL 전체
$$);
