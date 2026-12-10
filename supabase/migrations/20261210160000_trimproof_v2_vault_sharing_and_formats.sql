-- Trim Proof v2: Free AI preview quota, new high-CPC print formats, private Export Vault
-- (with 14-day free copy/typo re-exports), SVG/PDF design-assets support, and shareable
-- client proof sign-off links. Never touches starseeker.* schema.

-- 1. Track free watermarked real-AI preview quota per verified human account
alter table public.users
add column if not exists free_ai_previews_used integer not null default 0;

-- 2. Expand primary_use_case check constraint & signup profile trigger for new formats
do $$
declare
  constraint_name text;
begin
  select conname into constraint_name
  from pg_constraint
  where conrelid = 'public.users'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%primary_use_case%'
  limit 1;

  if constraint_name is not null then
    execute format('alter table public.users drop constraint %I', constraint_name);
  end if;
end $$;

alter table public.users
add constraint users_primary_use_case_check
check (
  primary_use_case is null
  or primary_use_case in (
    'business_cards',
    'flyers',
    'posters',
    'brochures',
    'postcards',
    'letterhead',
    'rack_cards',
    'door_hangers',
    'eddm_flats',
    'pdf_preflight',
    'mixed_print'
  )
);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata jsonb;
  monthly_print_jobs_value text;
  primary_use_case_value text;
  plan_interest_value text;
begin
  metadata := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  monthly_print_jobs_value := metadata ->> 'monthly_print_jobs';
  primary_use_case_value := metadata ->> 'primary_use_case';
  plan_interest_value := metadata ->> 'plan_interest';

  insert into public.users (
    id,
    email,
    full_name,
    company_name,
    role,
    company_website,
    phone,
    monthly_print_jobs,
    primary_use_case,
    plan_interest,
    marketing_consent,
    onboarding_completed_at
  )
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(left(btrim(metadata ->> 'full_name'), 120), ''),
    nullif(left(btrim(metadata ->> 'company_name'), 140), ''),
    nullif(left(btrim(metadata ->> 'role'), 100), ''),
    nullif(left(btrim(metadata ->> 'company_website'), 180), ''),
    nullif(left(btrim(metadata ->> 'phone'), 40), ''),
    case
      when monthly_print_jobs_value in ('1-3', '4-10', '11-25', '26-plus') then monthly_print_jobs_value
      else null
    end,
    case
      when primary_use_case_value in (
        'business_cards',
        'flyers',
        'posters',
        'brochures',
        'postcards',
        'letterhead',
        'rack_cards',
        'door_hangers',
        'eddm_flats',
        'pdf_preflight',
        'mixed_print'
      ) then primary_use_case_value
      else null
    end,
    case
      when plan_interest_value in ('demo', 'single_export', 'pro') then plan_interest_value
      else 'demo'
    end,
    coalesce(metadata ->> 'marketing_consent' = 'true', false),
    now()
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.users.full_name),
    company_name = coalesce(excluded.company_name, public.users.company_name),
    role = coalesce(excluded.role, public.users.role),
    company_website = coalesce(excluded.company_website, public.users.company_website),
    phone = coalesce(excluded.phone, public.users.phone),
    monthly_print_jobs = coalesce(excluded.monthly_print_jobs, public.users.monthly_print_jobs),
    primary_use_case = coalesce(excluded.primary_use_case, public.users.primary_use_case),
    plan_interest = coalesce(excluded.plan_interest, public.users.plan_interest),
    marketing_consent = excluded.marketing_consent,
    onboarding_completed_at = coalesce(public.users.onboarding_completed_at, excluded.onboarding_completed_at),
    updated_at = now();

  return new;
end;
$$;

-- 3. Expand projects.product_type check constraint for new formats
do $$
declare
  constraint_name text;
begin
  select conname into constraint_name
  from pg_constraint
  where conrelid = 'public.projects'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%product_type%'
  limit 1;

  if constraint_name is not null then
    execute format('alter table public.projects drop constraint %I', constraint_name);
  end if;
end $$;

alter table public.projects
add constraint projects_product_type_check
check (
  product_type in (
    'business_card',
    'postcard',
    'flyer',
    'poster',
    'brochure',
    'letterhead',
    'rack_card',
    'door_hanger',
    'eddm_flat',
    'existing_pdf'
  )
);

-- 4. Private storage buckets: allow sanitized SVG/PNG uploads in design-assets + create private export-vault
update storage.buckets
set
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = array['image/png', 'image/svg+xml', 'application/pdf']
where id = 'design-assets';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'export-vault',
  'export-vault',
  false,
  52428800,
  array['application/pdf', 'image/svg+xml', 'image/png', 'application/json']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf', 'image/svg+xml', 'image/png', 'application/json'];

-- 5. Persistent Export Vault table (paid clean exports + 14-day free copy/typo re-export window)
create table if not exists public.export_vault (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  saved_design_id uuid references public.saved_designs(id) on delete set null,
  job_id text not null unique,
  export_kind text not null default 'studio' check (export_kind in ('studio', 'pdf_fix', 'batch_csv')),
  title text not null default 'Print Proof',
  product_type text not null,
  print_profile text not null default 'USWebCoatedSWOP',
  pdfx_path text not null,
  source_pdf_path text,
  svg_master_path text,
  preview_png_path text,
  back_preview_png_path text,
  report_json jsonb not null default '{}'::jsonb,
  layout_spec jsonb,
  entitlement_source text not null check (entitlement_source in ('export_credit', 'subscription', 'free_reexport')),
  parent_vault_id uuid references public.export_vault(id) on delete set null,
  free_reexport_expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);

create index if not exists idx_export_vault_user_created on public.export_vault(user_id, created_at desc);
create index if not exists idx_export_vault_design on public.export_vault(saved_design_id, created_at desc);

alter table public.export_vault enable row level security;

drop policy if exists "Users can view their own export vault items" on public.export_vault;
create policy "Users can view their own export vault items"
on public.export_vault for select
to authenticated
using (user_id = auth.uid());

-- 6. Shareable Read-Only Client Proof Sign-Off Links
create table if not exists public.proof_shares (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  saved_design_id uuid references public.saved_designs(id) on delete cascade,
  vault_id uuid references public.export_vault(id) on delete set null,
  client_name text not null default '',
  job_name text not null default '',
  product_type text not null,
  layout_spec jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'changes_requested')),
  signer_name text,
  signer_email text,
  signer_notes text,
  signed_at timestamptz,
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now()
);

create index if not exists idx_proof_shares_user_created on public.proof_shares(user_id, created_at desc);
create index if not exists idx_proof_shares_token on public.proof_shares(token);

alter table public.proof_shares enable row level security;

drop policy if exists "Users can manage their own proof shares" on public.proof_shares;
create policy "Users can manage their own proof shares"
on public.proof_shares for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());
