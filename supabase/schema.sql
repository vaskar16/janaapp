create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_bn text not null default '',
  excerpt_en text not null default '',
  excerpt_bn text not null default '',
  category text not null check (category in (
    'government-services',
    'west-bengal-services',
    'mobile-tips',
    'government-schemes',
    'ai-tools',
    'cyber-awareness'
  )),
  featured_image text not null default '',
  content_en text not null default '',
  content_bn text not null default '',
  required_documents text[] not null default '{}',
  eligibility text[] not null default '{}',
  important_info text not null default '',
  official_portal_url text not null default '',
  official_portal_label text not null default '',
  youtube_video_url text,
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  is_popular_service boolean not null default false,
  views bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_category_idx on public.articles(category);
create index if not exists articles_slug_idx on public.articles(slug);

alter table public.articles enable row level security;

create policy "Articles are publicly readable"
on public.articles for select
using (true);

create policy "Service role can manage articles"
on public.articles for all
to service_role
using (true)
with check (true);
