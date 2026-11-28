-- =====================================================================
-- Circula — per-category impact (Phase 4)
-- The public counter (Tela 6) runs without a session, so RLS hides the
-- checkins table from it. Like neighborhood_impact, this view runs with
-- the owner's rights and exposes only aggregates, never single check-ins.
-- =====================================================================

create view public.neighborhood_category_impact as
select n.id   as neighborhood_id,
       n.slug,
       date_trunc('month', c.checkin_date)::date as month,
       b.category,
       sum(c.amount_brl)                        as total_brl,
       count(*)                                 as checkins
from public.checkins c
join public.businesses b on b.id = c.business_id
join public.neighborhoods n on n.id = b.neighborhood_id
group by n.id, n.slug, date_trunc('month', c.checkin_date), b.category;

grant select on public.neighborhood_category_impact to anon, authenticated;
