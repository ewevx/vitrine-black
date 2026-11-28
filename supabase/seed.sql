-- =====================================================================
-- Circula — demo seed (Feira da Aurora, Recife-PE)
-- All stalls, people and numbers below are FICTIONAL demo data.
-- Run AFTER 001_init.sql (SQL Editor) or automatically via `supabase db reset`.
-- Demo password for every test user: circula123
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Pilot location
-- Coordinates are approximate (Rua da Aurora, left bank of the Capibaribe).
-- Double-check on OpenStreetMap before the demo.
-- ---------------------------------------------------------------------
insert into public.neighborhoods (id, name, slug, city, lat, lng) values
  ('a0000000-0000-4000-8000-000000000001', 'Feira da Aurora', 'feira-da-aurora', 'Recife', -8.0600, -34.8800);

-- ---------------------------------------------------------------------
-- 2. Demo users (auth.users + auth.identities so e-mail login works)
--   lucas@demo.test  consumer (2 of 3 stalls done -> completes the challenge live in the demo)
--   cida@demo.test   owner of "Tranças da Cida"
--   kaue@demo.test   owner of "Kauê Estampas"
--   cliente01..10    background customers that feed the impact counter
-- ---------------------------------------------------------------------
with demo_users (id, email, name) as (
  values
    ('00000000-0000-4000-8000-000000000001'::uuid, 'lucas@demo.test', 'Lucas'),
    ('00000000-0000-4000-8000-000000000002'::uuid, 'cida@demo.test', 'Cida Santos'),
    ('00000000-0000-4000-8000-000000000003'::uuid, 'kaue@demo.test', 'Kauê'),
    ('00000000-0000-4000-8000-000000000101'::uuid, 'cliente01@demo.test', 'Cliente 01'),
    ('00000000-0000-4000-8000-000000000102'::uuid, 'cliente02@demo.test', 'Cliente 02'),
    ('00000000-0000-4000-8000-000000000103'::uuid, 'cliente03@demo.test', 'Cliente 03'),
    ('00000000-0000-4000-8000-000000000104'::uuid, 'cliente04@demo.test', 'Cliente 04'),
    ('00000000-0000-4000-8000-000000000105'::uuid, 'cliente05@demo.test', 'Cliente 05'),
    ('00000000-0000-4000-8000-000000000106'::uuid, 'cliente06@demo.test', 'Cliente 06'),
    ('00000000-0000-4000-8000-000000000107'::uuid, 'cliente07@demo.test', 'Cliente 07'),
    ('00000000-0000-4000-8000-000000000108'::uuid, 'cliente08@demo.test', 'Cliente 08'),
    ('00000000-0000-4000-8000-000000000109'::uuid, 'cliente09@demo.test', 'Cliente 09'),
    ('00000000-0000-4000-8000-000000000110'::uuid, 'cliente10@demo.test', 'Cliente 10')
),
inserted as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  )
  select
    '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
    extensions.crypt('circula123', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('name', name), now(), now(),
    '', '', '', ''
  from demo_users
  returning id, email
)
insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text,
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now(), now()
from inserted;

-- ---------------------------------------------------------------------
-- 3. Eight verified stalls along Rua da Aurora (fictional names)
-- ---------------------------------------------------------------------
insert into public.businesses
  (id, owner_id, neighborhood_id, name, category, description, services, opening_hours, whatsapp, lat, lng, seal_status, lgpd_consent_at)
values
  ('b0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001',
   'Tranças da Cida', 'beleza',
   'Turbantes, brincos e tranças feitos à mão. Há 15 anos cuidando da coroa de quem passa pela Aurora.',
   '[{"name":"Box braids","price":180},{"name":"Turbante","price":45},{"name":"Brinco artesanal","price":25}]',
   'Sáb e dom, 15h às 21h', '81900000001', -8.06250, -34.88080, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001',
   'Kauê Estampas', 'moda',
   'Camisetas e ecobags com maracatu, afoxé e personalidades negras de Pernambuco.',
   '[{"name":"Camiseta Maracatu","price":69},{"name":"Ecobag","price":35}]',
   'Sáb e dom, 15h às 21h', '81900000002', -8.06180, -34.88060, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000003', null, 'a0000000-0000-4000-8000-000000000001',
   'Tabuleiro da Dandara', 'comida',
   'Acarajé, abará e cocada feitos na hora, com tempero de família.',
   '[{"name":"Acarajé","price":18},{"name":"Abará","price":15},{"name":"Cocada","price":6}]',
   'Sáb e dom, 16h às 22h', '81900000003', -8.06110, -34.88040, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000004', null, 'a0000000-0000-4000-8000-000000000001',
   'Ateliê Bordado Ancestral', 'moda',
   'Batas, saias e acessórios bordados com padrões de inspiração africana.',
   '[{"name":"Bata bordada","price":120},{"name":"Faixa de cabelo","price":20}]',
   'Sáb e dom, 15h às 21h', '81900000004', -8.06040, -34.88020, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000005', null, 'a0000000-0000-4000-8000-000000000001',
   'Café Quilombola', 'comida',
   'Café coado de pequenos produtores e bolos de macaxeira e milho.',
   '[{"name":"Café coado","price":7},{"name":"Bolo de macaxeira","price":9}]',
   'Sáb e dom, 15h às 21h', '81900000005', -8.05970, -34.88000, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000006', null, 'a0000000-0000-4000-8000-000000000001',
   'Ervas e Cheiros da Zefa', 'beleza',
   'Sabonetes artesanais, óleos capilares e sachês de ervas.',
   '[{"name":"Sabonete artesanal","price":15},{"name":"Óleo capilar","price":30}]',
   'Sáb e dom, 15h às 21h', '81900000006', -8.05900, -34.87970, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000007', null, 'a0000000-0000-4000-8000-000000000001',
   'Livraria Griô', 'cultura',
   'Livros de autoras e autores negros e contação de histórias para crianças.',
   '[{"name":"Livro","price":40},{"name":"Contação de histórias","price":null}]',
   'Sáb e dom, 15h às 20h', '81900000007', -8.05830, -34.87940, 'verified', now()),

  ('b0000000-0000-4000-8000-000000000008', null, 'a0000000-0000-4000-8000-000000000001',
   'Afro Lente Fotografia', 'servicos',
   'Retratos na feira com o pôr do sol do Capibaribe ao fundo.',
   '[{"name":"Ensaio rápido (5 fotos)","price":80}]',
   'Sáb e dom, 16h às 19h', '81900000008', -8.05760, -34.87910, 'verified', now());

-- ---------------------------------------------------------------------
-- 4. Monthly challenge (current month, fictional sponsor)
-- ---------------------------------------------------------------------
insert into public.challenges (title, month, required_distinct_businesses, cashback_brl, sponsor_name)
values (
  'Desafio do Mês: conheça 3 barracas',
  date_trunc('month', timezone('America/Recife', now()))::date,
  3, 15, 'Banco Raiz (fictício)'
);

-- ---------------------------------------------------------------------
-- 5. ~30 check-ins this month so the counter starts with a realistic number.
-- day_offset is clamped to today, so the seed works on any day of the month.
-- The reward trigger creates wallet entries for customers who reach 3 stalls.
-- ---------------------------------------------------------------------
with params as (
  select date_trunc('month', timezone('America/Recife', now()))::date as month_start,
         (timezone('America/Recife', now()))::date as today
),
raw (user_suffix, business_suffix, amount, day_offset) as (
  values
    -- Lucas: 2 of 3 stalls (the 3rd check-in happens live in the pitch)
    ('000000000001', '000000000003', 18.00, 1),
    ('000000000001', '000000000005', 16.00, 2),
    -- background customers
    ('000000000101', '000000000001', 45.00, 0),
    ('000000000101', '000000000002', 69.00, 0),
    ('000000000101', '000000000003', 33.00, 1),
    ('000000000102', '000000000004', 120.00, 1),
    ('000000000102', '000000000005', 9.00, 1),
    ('000000000103', '000000000001', 180.00, 2),
    ('000000000103', '000000000006', 30.00, 2),
    ('000000000103', '000000000007', 40.00, 3),
    ('000000000104', '000000000002', 35.00, 3),
    ('000000000104', '000000000008', 80.00, 3),
    ('000000000105', '000000000003', 36.00, 4),
    ('000000000105', '000000000005', 14.00, 4),
    ('000000000105', '000000000001', 25.00, 5),
    ('000000000106', '000000000006', 15.00, 5),
    ('000000000106', '000000000007', 40.00, 6),
    ('000000000107', '000000000002', 69.00, 6),
    ('000000000107', '000000000004', 20.00, 7),
    ('000000000107', '000000000003', 18.00, 7),
    ('000000000108', '000000000001', 45.00, 8),
    ('000000000108', '000000000008', 80.00, 8),
    ('000000000109', '000000000005', 16.00, 9),
    ('000000000109', '000000000006', 45.00, 9),
    ('000000000109', '000000000002', 104.00, 10),
    ('000000000110', '000000000007', 80.00, 10),
    ('000000000110', '000000000003', 21.00, 11),
    ('000000000110', '000000000004', 120.00, 11),
    ('000000000102', '000000000001', 25.00, 12),
    ('000000000104', '000000000006', 30.00, 12)
)
insert into public.checkins (user_id, business_id, amount_brl, checkin_date, created_at)
select ('00000000-0000-4000-8000-' || r.user_suffix)::uuid,
       ('b0000000-0000-4000-8000-' || r.business_suffix)::uuid,
       r.amount,
       least(p.month_start + r.day_offset, p.today),
       (least(p.month_start + r.day_offset, p.today) + time '17:00') at time zone 'America/Recife'
from raw r cross join params p;

-- ---------------------------------------------------------------------
-- 6. A few published reviews (only possible because a check-in exists)
-- ---------------------------------------------------------------------
insert into public.reviews (checkin_id, rating, comment)
select c.id, v.rating, v.comment
from (values
  ('000000000101', '000000000001', 5, 'Turbante lindo e a Cida explica a história de cada estampa.'),
  ('000000000103', '000000000001', 5, 'Melhor box braids que já fiz.'),
  ('000000000107', '000000000002', 4, 'Camiseta de ótima qualidade.'),
  ('000000000105', '000000000003', 5, 'Acarajé quentinho e bem servido.')
) as v(user_suffix, business_suffix, rating, comment)
join public.checkins c
  on c.user_id = ('00000000-0000-4000-8000-' || v.user_suffix)::uuid
 and c.business_id = ('b0000000-0000-4000-8000-' || v.business_suffix)::uuid;
