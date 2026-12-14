create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key,
  name text not null,
  price numeric(10,2) not null check (price > 0),
  invite_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  product_id text not null references public.products(id),
  amount numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending','approved','delivered','failed')),
  preference_id text,
  payment_id text unique,
  approved_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

-- Migração segura para instalações que usaram a versão anterior com telefone.
alter table public.orders add column if not exists customer_email text;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='phone') then
    alter table public.orders alter column phone drop not null;
  end if;
end $$;

-- Troque os links de exemplo pelos convites reais dos grupos no WhatsApp.
insert into public.products (id,name,price,invite_url) values
('resenha-1500','Pacote Resenha',9.90,'https://chat.whatsapp.com/COLOQUE_O_LINK_DO_CANAL_RESENHA'),
('completo-10000','Pacote Completo',17.90,'https://chat.whatsapp.com/COLOQUE_O_LINK_DO_CANAL_COMPLETO')
on conflict (id) do update set name=excluded.name, price=excluded.price;

-- O acesso às tabelas deve ocorrer somente pelo servidor usando a service role key.
alter table public.products enable row level security;
alter table public.orders enable row level security;
