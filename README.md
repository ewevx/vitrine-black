# Circula · Feira da Aurora

MVP do hackathon Vibe Hack (tema Inovação Negra). Leia o `CLAUDE.md` antes de mexer no código.

**Status:** Fase 1 (Base) concluída. As telas são placeholders até as próximas fases.

## Rodar o front-end

```bash
npm install
cp .env.example .env      # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev               # http://localhost:5173
npm run dev -- --host     # para abrir no celular, na mesma rede Wi-Fi
```

A página inicial (`/`) é uma **verificação da Fase 1**: se aparecer "Supabase conectado ✓" com 8 barracas, a base está pronta.

## Configurar o Supabase (nuvem, o caminho mais rápido)

1. Crie um projeto em supabase.com (região São Paulo).
2. **Project Settings → API**: copie a *Project URL* e a *anon public key* para o `.env`.
3. **SQL Editor**: cole e rode `supabase/migrations/001_init.sql`.
4. **SQL Editor**: cole e rode `supabase/seed.sql`.
5. Reinicie o `npm run dev` e abra `/`.

Usuários de demonstração (senha `circula123`): `lucas@demo.test` (já tem 2 de 3 barracas no desafio), `cida@demo.test` (dona de Tranças da Cida), `kaue@demo.test` (dono de Kauê Estampas).

### Alternativa local (precisa de Docker)

```bash
supabase init            # só na primeira vez; aceite os padrões
supabase start
supabase db reset        # aplica migrations/ e seed.sql
```

## O que já está no banco

- 7 tabelas + a view `neighborhood_impact`, todas com RLS.
- Regras automáticas: selo só com consentimento + 2 indicações; retirar consentimento tira o selo; check-in único por barraca por dia, sempre com a data de hoje; nota ≤ 2 vai para moderação; 3 barracas distintas no mês geram o cashback de demonstração (uma vez).
- Realtime ligado na tabela `checkins` e bucket público `photos` (quando roda no Supabase).

## Comandos

```bash
npm run dev      # desenvolvimento
npm run build    # checagem de tipos + build de produção
npm run lint     # oxlint
```
