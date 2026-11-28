# Divisão da equipe — Circula (Vibe Hack)

Prazo final: **16h00**. Coffee break: **12h00–12h30**.
Painel com horário e tarefas: link do "Circula · Painel da equipe" (compartilhado no grupo).

---

## O que já está pronto

| Item | Onde |
|---|---|
| Problema, proto-personas (Cida, Kauê, Lucas), mapa de empatia, 5 porquês, "Como poderíamos" | Painel → anotações da Sprint 0 |
| Brainstorm, votação, conta do cashback (Banco Raiz fictício), rascunho das 6 telas, teste simulado com 8 correções | Painel → anotações da Sprint 1 |
| Especificação completa do MVP | `CLAUDE.md` |
| **Fase 1 (base):** Vite + React + TS + Tailwind v4 + Router, cliente Supabase, tipos, migration com RLS e triggers, seed da Feira da Aurora | este repositório |

---

## Quem faz o quê

Cada pessoa trabalha **na sua branch** e mexe **só nas suas pastas**. Assim ninguém pisa no código do outro.

### Ewerton — back-end, dados e IA · branch `back`

Pastas: `supabase/`, `src/hooks/`, `src/lib/` (exceto `copy.ts`), `src/types/`

1. **Agora:** criar o projeto no Supabase, rodar `001_init.sql` e `seed.sql`, mandar URL + anon key no grupo (cada um cola no próprio `.env`).
2. **Até 11h45:** subir os hooks com a assinatura do contrato abaixo, mesmo que ainda incompletos, para o front já usar.
3. **Sprint 3:** `useBusinesses`, `useBusiness`.
4. **Sprint 4:** `createCheckin`, `useChallenge`, `useImpact` (consulta a view a cada 5 s, porque o contador público não recebe Realtime por causa da RLS).
5. **Sprint 5:** Edge Function `generate-storefront` (Groq), `generateStorefront`, `saveStorefront`, `src/lib/demoFixtures.ts`.
6. **Sprint 6:** deploy (Vercel/Netlify), gravar vídeo de backup da demo.

### Pessoa B — front-end · branch `front`

Pastas: `src/components/`, `src/pages/`, `src/App.tsx`, `src/index.css`

1. **Sprint 2/3:** componentes base (`Button`, `Card`, `Badge`, `ProgressBar`, `Modal`), `SealBadge`, `BusinessCard`.
2. **Sprint 3:** Tela 1 `MapPage` (Leaflet + lista + filtros + banner) e Tela 2 `BusinessPage`.
3. **Sprint 4:** `QrScanner` + modal de valor (botões R$ 10/20/30/50), aviso de progresso, Tela 3 `MyChallengePage`, Tela 6 `NeighborhoodImpactPage`.
4. **Sprint 5:** Tela 4 `CreateStorefrontPage` (`AudioRecorder`, fotos, prévia editável, `ConsentCheckbox`) e Tela 5 `DashboardPage` (QR em tela cheia).
5. **Sprint 6:** loading, erros, responsividade.

Enquanto um hook não existir, use dados falsos dentro da própria tela e troque depois.

### Pessoa C — pesquisa, UX e pitch · branch `pitch`

Pastas: `docs/`, `src/lib/copy.ts`, `public/demo/`

1. **Sprint 3:** criar `src/lib/copy.ts` com **todos os textos da interface** (explicação do selo, roteiro das 3 perguntas, texto do consentimento LGPD resumido + completo, avisos de progresso, "cashback de demonstração"). O front importa daqui.
2. **Sprint 3:** dados do pitch (Censo 2022/IBGE, Sebrae) com fonte em `docs/dados.md`.
3. **Sprint 4:** slides (solução, 3 pilares, receita, selo e LGPD) e roteiro de 4 min em `docs/pitch.md`.
4. **Sprint 5:** gravar o áudio da "Cida" (20 s) em `public/demo/cida.webm`; o Ewerton usa no modo demo.
5. **Sprint 6:** revisar acessibilidade nas telas (contraste, botões 44 px, textos) e abrir as correções para a Pessoa B; ensaios do pitch.
6. **Entrega:** enviar na plataforma do hackathon.

---

## Contrato entre back e front

O Ewerton implementa, a Pessoa B usa. Tipos em `src/types/index.ts`.

```ts
// src/hooks/useBusinesses.ts
useBusinesses(category?: Category): { businesses: Business[]; loading: boolean; error: string | null }

// src/hooks/useBusiness.ts
useBusiness(id: string): { business: Business | null; reviews: Review[]; loading: boolean; error: string | null }

// src/hooks/useChallenge.ts
useChallenge(): {
  challenge: Challenge | null
  distinctCount: number        // stalls visited this month
  walletTotal: number          // demo cashback earned
  checkins: Checkin[]
  loading: boolean
  refresh: () => Promise<void>
}

// src/lib/checkins.ts
createCheckin(businessId: string, amount: number):
  Promise<{ ok: true; distinctCount: number; required: number } | { ok: false; error: 'duplicate' | 'auth' | 'unknown' }>

// src/hooks/useImpact.ts
useImpact(slug: string): { impact: NeighborhoodImpact | null; byCategory: { category: Category; total: number }[]; loading: boolean }

// src/lib/storefront.ts
generateStorefront(audio: Blob): Promise<StorefrontDraft>
saveStorefront(draft: StorefrontDraft, photos: File[], consent: boolean): Promise<Business>

// src/hooks/useOwnerDashboard.ts
useOwnerDashboard(): { business: Business | null; checkinsCount: number; newCustomers: number; totalBrl: number; loading: boolean }
```

---

## Como trabalhar com o git

```bash
git clone https://github.com/ewevx/vitrine-black.git && cd vitrine-black
npm install && cp .env.example .env        # colar URL e anon key
git checkout -b back                       # ou: front / pitch
# ... trabalhar ...
git add -A && git commit -m "mensagem"
git push -u origin back
```

**Juntar na `main` nos checkpoints** (um de cada vez, nesta ordem: `back` → `front` → `pitch`):

| Horário | Checkpoint |
|---|---|
| 11h55 | Telas 1 e 2 com dados reais |
| 13h25 | Check-in, desafio e contador funcionando |
| 14h30 | Teste ponta a ponta dos 3 momentos uau |
| 15h30 | Versão final congelada (depois disso, só correção de bug) |

Antes de juntar: `git checkout main && git pull`, depois `git merge back` (ou a sua branch), `npm run build` e `git push`. Depois volte para a sua branch e faça `git merge main` para receber o que os outros fizeram.

Se der conflito, quem estiver juntando chama o dono da pasta.
