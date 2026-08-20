create extension if not exists pgcrypto;

create type public.researcher_type as enum ('student','community');
create type public.user_role as enum ('researcher','supervisor','hod','secretariat','reviewer','committee_member','admin');
create type public.application_status as enum ('draft','payment_pending','payment_verification','supervisor_review','hod_review','secretariat_screening','reviewer_review','committee_review','correction_required','rejected','approved','certificate_issued');
create type public.payment_status as enum ('receipt_uploaded','under_verification','verified','rejected','correction_required');

create table public.profiles (
 id uuid primary key default gen_random_uuid(),
 user_id uuid unique not null references auth.users(id) on delete cascade,
 full_name text not null,
 email text not null unique,
 role public.user_role not null default 'researcher',
 researcher_type public.researcher_type not null,
 matric_number text,
 department text not null,
 programme text,
 organisation text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint student_matric_required check (researcher_type <> 'student' or nullif(trim(matric_number),'') is not null),
 constraint student_caleb_email check (researcher_type <> 'student' or lower(email) like '%@calebuniversity.edu.ng')
);

create table public.researcher_relationships (
 id uuid primary key default gen_random_uuid(),
 student_user_id uuid not null references auth.users(id) on delete cascade,
 supervisor_user_id uuid not null references auth.users(id) on delete restrict,
 hod_user_id uuid references auth.users(id) on delete restrict,
 department text not null,
 active boolean not null default true,
 created_at timestamptz not null default now(),
 unique(student_user_id, department, active)
);

create table public.ethics_applications (
 id uuid primary key default gen_random_uuid(),
 reference_no text unique not null,
 researcher_id uuid not null references public.profiles(id) on delete restrict,
 title text not null,
 protocol_summary text,
 status public.application_status not null default 'draft',
 submitted_at timestamptz,
 updated_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);

create table public.application_payments (
 id uuid primary key default gen_random_uuid(),
 application_id uuid unique not null references public.ethics_applications(id) on delete cascade,
 amount numeric(14,2) not null check(amount >= 0),
 currency text not null default 'NGN',
 payment_reference text,
 payment_date date,
 receipt_path text,
 status public.payment_status not null default 'receipt_uploaded',
 verified_by uuid references auth.users(id),
 verified_at timestamptz,
 verification_note text,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.workflow_actions (
 id uuid primary key default gen_random_uuid(),
 application_id uuid not null references public.ethics_applications(id) on delete cascade,
 actor_user_id uuid references auth.users(id),
 actor_role public.user_role not null,
 action text not null,
 from_status public.application_status,
 to_status public.application_status,
 comments text,
 created_at timestamptz not null default now()
);

create table public.committee_decisions (
 id uuid primary key default gen_random_uuid(),
 application_id uuid not null references public.ethics_applications(id) on delete cascade,
 decision text not null check(decision in ('approved','rejected','correction_required')),
 conditions text,
 meeting_date date,
 decided_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);

create table public.certificates (
 id uuid primary key default gen_random_uuid(),
 application_id uuid unique not null references public.ethics_applications(id) on delete restrict,
 certificate_no text unique not null,
 verification_token uuid unique not null default gen_random_uuid(),
 issue_date timestamptz not null default now(),
 issued_by uuid references auth.users(id)
);

create table public.audit_logs (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id),
 application_id uuid references public.ethics_applications(id) on delete set null,
 action text not null,
 entity_type text,
 entity_id text,
 metadata jsonb,
 created_at timestamptz not null default now()
);

create table public.fees (
 id uuid primary key default gen_random_uuid(),
 researcher_type public.researcher_type not null,
 fee_name text not null,
 amount numeric(14,2) not null check(amount >= 0),
 currency text not null default 'NGN',
 active boolean not null default true,
 updated_at timestamptz not null default now()
);

create index idx_apps_researcher on public.ethics_applications(researcher_id);
create index idx_apps_status on public.ethics_applications(status);
create index idx_payments_status on public.application_payments(status);
create index idx_workflow_application on public.workflow_actions(application_id);
create index idx_audit_application on public.audit_logs(application_id);

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where user_id=auth.uid() and role in ('supervisor','hod','secretariat','reviewer','committee_member','admin'));
$$;

create or replace function public.current_role()
returns public.user_role language sql stable security definer set search_path=public as $$
 select role from public.profiles where user_id=auth.uid() limit 1;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(user_id,full_name,email,researcher_type,department,matric_number,programme,organisation)
 values(
   new.id,
   coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
   lower(new.email),
   coalesce((new.raw_user_meta_data->>'researcher_type')::public.researcher_type,'community'),
   coalesce(new.raw_user_meta_data->>'department','Not specified'),
   nullif(new.raw_user_meta_data->>'matric_number',''),
   nullif(new.raw_user_meta_data->>'programme',''),
   nullif(new.raw_user_meta_data->>'organisation','')
 )
 on conflict(user_id) do nothing;
 return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.researcher_relationships enable row level security;
alter table public.ethics_applications enable row level security;
alter table public.application_payments enable row level security;
alter table public.workflow_actions enable row level security;
alter table public.committee_decisions enable row level security;
alter table public.certificates enable row level security;
alter table public.audit_logs enable row level security;
alter table public.fees enable row level security;

create policy profiles_self_select on public.profiles for select using(user_id=auth.uid() or public.is_staff());
create policy profiles_self_update on public.profiles for update using(user_id=auth.uid() or public.current_role()='admin');
create policy profiles_staff_insert on public.profiles for insert with check(user_id=auth.uid() or public.current_role()='admin');

create policy relationships_student_select on public.researcher_relationships for select using(student_user_id=auth.uid() or supervisor_user_id=auth.uid() or hod_user_id=auth.uid() or public.current_role() in ('secretariat','admin'));
create policy relationships_admin_all on public.researcher_relationships for all using(public.current_role()='admin') with check(public.current_role()='admin');

create policy applications_owner_select on public.ethics_applications for select using(researcher_id in(select id from public.profiles where user_id=auth.uid()) or public.is_staff());
create policy applications_owner_insert on public.ethics_applications for insert with check(researcher_id in(select id from public.profiles where user_id=auth.uid()));
create policy applications_owner_update on public.ethics_applications for update using(researcher_id in(select id from public.profiles where user_id=auth.uid()) or public.is_staff());

create policy payments_owner_select on public.application_payments for select using(application_id in(select ea.id from public.ethics_applications ea join public.profiles p on p.id=ea.researcher_id where p.user_id=auth.uid()) or public.is_staff());
create policy payments_owner_insert on public.application_payments for insert with check(application_id in(select ea.id from public.ethics_applications ea join public.profiles p on p.id=ea.researcher_id where p.user_id=auth.uid()));
create policy payments_staff_update on public.application_payments for update using(public.is_staff());

create policy workflow_visible on public.workflow_actions for select using(application_id in(select ea.id from public.ethics_applications ea join public.profiles p on p.id=ea.researcher_id where p.user_id=auth.uid()) or public.is_staff());
create policy workflow_staff_insert on public.workflow_actions for insert with check(public.is_staff());

create policy committee_staff on public.committee_decisions for select using(public.is_staff());
create policy committee_insert on public.committee_decisions for insert with check(public.current_role() in ('committee_member','admin'));

create policy certificates_public_read on public.certificates for select using(true);
create policy certificates_staff_write on public.certificates for all using(public.current_role() in ('secretariat','admin')) with check(public.current_role() in ('secretariat','admin'));

create policy audit_staff_read on public.audit_logs for select using(user_id=auth.uid() or public.is_staff());
create policy audit_staff_insert on public.audit_logs for insert with check(auth.uid() is not null);

create policy fees_public_read on public.fees for select using(active=true);
create policy fees_admin_write on public.fees for all using(public.current_role()='admin') with check(public.current_role()='admin');

insert into public.fees(researcher_type,fee_name,amount,currency) values
('student','Research Ethics Review Fee',0,'NGN'),
('community','Research Ethics Review Fee',0,'NGN')
on conflict do nothing;

insert into storage.buckets(id,name,public) values('culrec-documents','culrec-documents',false)
on conflict(id) do nothing;

create policy storage_owner_read on storage.objects for select to authenticated
using(bucket_id='culrec-documents' and (owner_id=auth.uid()::text or public.is_staff()));
create policy storage_owner_insert on storage.objects for insert to authenticated
with check(bucket_id='culrec-documents' and owner_id=auth.uid()::text);
create policy storage_owner_delete on storage.objects for delete to authenticated
using(bucket_id='culrec-documents' and (owner_id=auth.uid()::text or public.current_role()='admin'));

create or replace function public.generate_reference()
returns text language plpgsql as $$
declare result text;
begin
 result := 'CULREC-' || to_char(now(),'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 return result;
end;
$$;

create or replace function public.public_certificate(p_certificate_no text)
returns table(certificate_no text, issue_date timestamptz, valid boolean)
language sql stable security definer set search_path=public as $$
 select c.certificate_no,c.issue_date,true
 from public.certificates c
 join public.ethics_applications ea on ea.id=c.application_id
 where upper(c.certificate_no)=upper(p_certificate_no)
 and ea.status='certificate_issued';
$$;
