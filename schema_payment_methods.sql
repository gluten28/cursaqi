create table if not exists public.payment_methods (
  id uuid primary key,
  name text not null,
  type text not null,
  account_name text,
  phone text,
  bank text,
  account_number text,
  nib text,
  iban text,
  instructions text,
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.payment_methods enable row level security;

drop policy if exists "Leitura pública dos métodos de pagamento" on public.payment_methods;
create policy "Leitura pública dos métodos de pagamento"
on public.payment_methods
for select
to anon, authenticated
using (is_active = true);

-- Remove eventuais duplicados mantendo apenas os 3 métodos oficiais (M-Pesa, e-Mola e BIM)
delete from public.payment_methods
where id not in (
  '11111111-1111-4111-8111-111111111101',
  '11111111-1111-4111-8111-111111111102',
  '11111111-1111-4111-8111-111111111103'
)
and type in ('mpesa', 'emola', 'bank');

-- Métodos de pagamento manuais oficiais da CursaQI (Titular: Aldo Bonifácio Valige)
insert into public.payment_methods (id, name, type, account_name, phone, bank, account_number, instructions, is_active, display_order)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'M-Pesa',
    'mpesa',
    'Aldo Bonifácio Valige',
    '844302388',
    'Vodacom Moçambique',
    null,
    'Transfira o valor para o M-Pesa 844302388 (Aldo Bonifácio Valige) e envie a referência ou comprovativo.',
    true,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'e-Mola',
    'emola',
    'Aldo Bonifácio Valige',
    '873308934',
    'Movitel Moçambique',
    null,
    'Transfira o valor para o e-Mola 873308934 (Aldo Bonifácio Valige) e envie a referência ou comprovativo.',
    true,
    2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Millennium BIM',
    'bank',
    'Aldo Bonifácio Valige',
    null,
    'Millennium BIM',
    '1262711081',
    'Transfira o valor para a conta BIM 1262711081 (Aldo Bonifácio Valige) e envie a referência ou comprovativo.',
    true,
    3
  )
on conflict (id) do update set
  name = excluded.name,
  type = excluded.type,
  account_name = excluded.account_name,
  phone = excluded.phone,
  bank = excluded.bank,
  account_number = excluded.account_number,
  instructions = excluded.instructions,
  is_active = excluded.is_active,
  display_order = excluded.display_order,
  updated_at = now();

-- Tabela para subscrições de notificações Web Push (PWA)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  endpoint text not null unique,
  p256dh text,
  auth text,
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

drop policy if exists "Utilizadores gerem as suas subscrições push" on public.push_subscriptions;
create policy "Utilizadores gerem as suas subscrições push"
on public.push_subscriptions
for all
to authenticated
using (lower(user_email) = lower(auth.jwt() ->> 'email'))
with check (lower(user_email) = lower(auth.jwt() ->> 'email'));
