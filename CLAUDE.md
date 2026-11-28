# CLAUDE.md — Circula (Vitrine Preta 2.0)

> Projeto de hackathon (Vibe Hack — tema **Inovação Negra**).
> Este arquivo orienta o Claude Code a construir o MVP. Leia tudo antes de escrever código.

---

## 1. Visão do produto

**Circula** transforma a vontade de apoiar empreendedores negros em **compras reais e mensuráveis**.

### Local do piloto
**Feira da Aurora** — Rua da Aurora, à margem do rio Capibaribe, Centro do Recife (PE).
Coordenadas aproximadas: `-8.0600, -34.8800` (confirmar no OpenStreetMap antes do seed).
Feira ao ar livre: os "negócios" do app são **barracas de expositores negros** ao longo da Rua da Aurora.

**"Como poderíamos…"**
> …fazer quem passeia pela Feira da Aurora descobrir os empreendedores negros e voltar a comprar deles todo mês, sem dar trabalho extra a quem vende?

**Causa raiz (5 porquês):** falta visibilidade sem esforço para quem vende, um gatilho de hábito para quem compra e prova de impacto para quem financia.

### Personas (proto-personas por dedução — validação simulada, sem entrevistas reais)
- **Cida Santos (48), trancista** — barraca de turbantes, brincos e acessórios afro na Feira da Aurora. Vende por Pix e dinheiro, divulga só no Instagram pessoal. Sem tempo para cadastro, sem verba para anúncio, medo de avaliação injusta. Quer cliente novo que volte.
- **Kauê (26), estampador** — camisetas e ecobags com temas afro-pernambucanos. Usa Instagram, mas tem pouco alcance. Precisa de **dados de vendas e de impacto** para editais e patrocínio.
- **Lucas (27), analista** — passeia na feira no fim de semana, paga com Pix. Quer apoiar, mas não sabe quais barracas são de empreendedores negros, e esquece de voltar.

### Hipóteses (checadas por teste simulado: percurso cognitivo + heurísticas de Nielsen)
- **H1:** o expositor cria a vitrine por áudio, mas não preencheria formulário.
- **H2:** o visitante topa um desafio com R$ 15 de cashback para conhecer 3 barracas.
- **H3:** o contador "R$ X circularam na Feira da Aurora" motiva quem compra e quem patrocina.
- **H4:** o expositor aceita o selo por autodeclaração com consentimento e prefere avaliações só de quem comprou.

### Os 3 pilares
1. **Vitrine em 2 minutos** — o empreendedor grava um áudio + envia até 3 fotos; a IA gera a página do negócio.
2. **Desafio do Mês** — "Compre em 3 negócios negros diferentes este mês e ganhe R$ 15 de cashback" (cashback **simulado** no MVP).
3. **Contador de Impacto** — "R$ X circularam na Feira da Aurora este mês", por pessoa, por negócio e total.

### O "uau" da demo (prioridade máxima)
1. Áudio → vitrine pronta em segundos.
2. Check-in por QR → barra do desafio avança.
3. Contador da feira sobe ao vivo.

Se o tempo apertar, **corte qualquer coisa que não sirva a esses 3 momentos**.

---

## 2. Stack

| Camada | Tecnologia |
|---|---|
| Front-end | React + Vite + TypeScript |
| Estilo | Tailwind CSS v4 |
| Roteamento | React Router |
| Backend / BD / Auth / Storage | Supabase (Postgres, Auth, Storage, Realtime, Edge Functions) |
| Mapa | Leaflet + react-leaflet + OpenStreetMap (sem chave de API) |
| IA | Groq — Whisper (transcrição) + LLM (gerar JSON da vitrine) |
| QR | `qrcode.react` (gerar) e `html5-qrcode` (ler) |
| Ícones | `lucide-react` |

**Regra de segurança:** a chave do Groq **nunca** vai para o front-end. Toda chamada ao Groq passa por uma **Supabase Edge Function** (`generate-storefront`).

---

## 3. Estrutura de pastas

```
circula/
├── CLAUDE.md
├── .env.example
├── src/
│   ├── main.tsx
│   ├── App.tsx                 # routes
│   ├── lib/
│   │   ├── supabase.ts         # supabase client
│   │   └── format.ts           # currency/date helpers (pt-BR)
│   ├── types/
│   │   └── index.ts            # shared TS types
│   ├── hooks/
│   │   ├── useBusinesses.ts
│   │   ├── useChallenge.ts
│   │   └── useImpact.ts        # realtime counter
│   ├── components/
│   │   ├── ui/                 # Button, Card, Badge, ProgressBar, Modal
│   │   ├── BusinessCard.tsx
│   │   ├── SealBadge.tsx       # selo "Negócio Negro"
│   │   ├── ChallengeProgress.tsx
│   │   ├── ImpactCounter.tsx
│   │   ├── AudioRecorder.tsx
│   │   ├── QrScanner.tsx
│   │   └── ConsentCheckbox.tsx # LGPD
│   └── pages/
│       ├── consumer/
│       │   ├── MapPage.tsx           # Tela 1
│       │   ├── BusinessPage.tsx      # Tela 2
│       │   └── MyChallengePage.tsx   # Tela 3
│       ├── business/
│       │   ├── CreateStorefrontPage.tsx  # Tela 4
│       │   └── DashboardPage.tsx         # Tela 5
│       └── public/
│           └── NeighborhoodImpactPage.tsx # Tela 6
└── supabase/
    ├── migrations/
    │   └── 001_init.sql
    ├── seed.sql
    └── functions/
        └── generate-storefront/
            └── index.ts
```

---

## 4. Modelo de dados (Supabase / Postgres)

> **Fonte da verdade:** `supabase/migrations/001_init.sql` (Fase 1 concluída). Em relação ao esquema abaixo, a migration acrescenta: `neighborhoods.slug` (rota `/impacto/:local`), `checkins.checkin_date` com `unique (user_id, business_id, checkin_date)` (1 check-in por barraca por dia, data forçada para hoje), `unique (user_id, challenge_id)` em `wallet_entries`, e triggers para selo, consentimento, moderação e cashback. A view `neighborhood_impact` também expõe `slug`.

```sql
-- Neighborhoods = pilot locations (a fair or a neighborhood). MVP has one row: Feira da Aurora
create table neighborhoods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null default 'Recife',
  lat double precision not null,
  lng double precision not null
);

-- Businesses (the seal belongs to the BUSINESS, never to a person profile)
create table businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id),
  neighborhood_id uuid references neighborhoods(id),
  name text not null,
  category text not null check (category in ('beleza','comida','moda','servicos','cultura','outros')),
  description text,
  services jsonb default '[]',      -- [{ "name": "...", "price": 0 }]
  opening_hours text,
  whatsapp text,
  photos text[] default '{}',       -- storage URLs
  lat double precision,
  lng double precision,
  seal_status text not null default 'pending'
    check (seal_status in ('pending','verified')),
  lgpd_consent_at timestamptz,      -- required to request the seal
  created_at timestamptz default now()
);

-- Community validation for the seal (2 endorsements => verified)
create table seal_endorsements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  endorser_business_id uuid references businesses(id) on delete cascade,
  created_at timestamptz default now(),
  unique (business_id, endorser_business_id)
);

-- Check-ins (QR at the counter) — the only way to unlock a review
create table checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  business_id uuid references businesses(id),
  amount_brl numeric(10,2) not null check (amount_brl > 0),
  created_at timestamptz default now()
);

-- Reviews (only after a check-in; negative ones wait for moderation)
create table reviews (
  id uuid primary key default gen_random_uuid(),
  checkin_id uuid unique references checkins(id),
  rating int not null check (rating between 1 and 5),
  comment text,
  status text not null default 'published'
    check (status in ('published','pending_moderation','rejected')),
  created_at timestamptz default now()
);

-- Monthly challenge
create table challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  month date not null,              -- first day of the month
  required_distinct_businesses int not null default 3,
  cashback_brl numeric(10,2) not null default 15,
  sponsor_name text                 -- e.g. fictional sponsor in the demo
);

-- Simulated wallet (NO real money in the MVP)
create table wallet_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  challenge_id uuid references challenges(id),
  amount_brl numeric(10,2) not null,
  created_at timestamptz default now()
);

-- Impact view used by the counter
create view neighborhood_impact as
select n.id as neighborhood_id,
       n.name,
       date_trunc('month', c.created_at) as month,
       sum(c.amount_brl) as total_brl,
       count(distinct c.user_id) as unique_customers,
       count(distinct c.business_id) as active_businesses
from checkins c
join businesses b on b.id = c.business_id
join neighborhoods n on n.id = b.neighborhood_id
group by n.id, n.name, date_trunc('month', c.created_at);
```

### Regras de negócio
- **Selo:** `seal_status = 'verified'` quando houver **≥ 2** `seal_endorsements` de negócios já verificados **e** `lgpd_consent_at` preenchido. Implementar como trigger ou função SQL. Para a demo, os negócios do seed já vêm `verified`.
- **Avaliação:** só pode existir com `checkin_id` válido do próprio usuário. Se `rating <= 2`, `status = 'pending_moderation'`.
- **Desafio:** concluído quando o usuário tem check-ins em `required_distinct_businesses` negócios **distintos** no mês → criar `wallet_entries` com o cashback (uma vez por desafio).
- **Contador:** usar Supabase Realtime na tabela `checkins` para atualizar `ImpactCounter` ao vivo.
- **RLS:** habilitar em todas as tabelas. Leitura pública de `businesses` (somente `verified`), `reviews` publicadas e `neighborhood_impact`. Escrita só do próprio usuário/dono.

---

## 5. Telas

### Consumidor
1. **MapPage (`/`)** — mapa Leaflet da Feira da Aurora (Rua da Aurora) + lista de barracas em de `BusinessCard` abaixo; filtros por categoria; `SealBadge` visível; banner do desafio do mês no topo.
2. **BusinessPage (`/negocio/:id`)** — fotos (carrossel), descrição, serviços com preço, horário, botão **WhatsApp** (`https://wa.me/55...`), botão **"Fiz check-in"** (abre `QrScanner`, pede valor gasto), avaliações publicadas.
3. **MyChallengePage (`/meu-desafio`)** — `ChallengeProgress` (ex.: 2/3), cashback a liberar, "Meu impacto: R$ X em Y negócios", histórico de check-ins.

### Empreendedor
4. **CreateStorefrontPage (`/empreendedor/criar`)** — `AudioRecorder` (MediaRecorder API) + upload de até 3 fotos → chama a Edge Function → mostra **prévia editável** → `ConsentCheckbox` (LGPD) → salvar.
5. **DashboardPage (`/empreendedor/painel`)** — nº de check-ins, clientes novos no mês, total recebido via Circula, **QR code para imprimir** (codifica `business_id`).

### Ajustes do teste simulado (obrigatórios nas telas acima)
- **Selo:** tocar no `SealBadge` abre "O que é o selo?" em 2 linhas.
- **Check-in:** valor por botões rápidos (R$ 10, 20, 30, 50) + "outro valor"; bloquear check-in duplicado na mesma barraca no mesmo dia.
- **Após o check-in:** aviso "2 de 3! Falta 1 barraca para R$ 15" com link para Meu desafio.
- **Texto do cashback:** "cashback de demonstração" (não usar "simulado" na interface).
- **Vitrine por voz:** mostrar na tela o roteiro de 3 perguntas ("Qual o nome da sua barraca?", "O que você vende e por quanto?", "Em que dias e horários você está na feira?"); estado "gerando sua vitrine..." animado; cada campo da prévia editável com aviso "confira antes de publicar".
- **Consentimento LGPD:** resumo em 1 linha + "ler mais".
- **Painel:** botão "Mostrar QR em tela cheia", além de imprimir.

### Pública
6. **NeighborhoodImpactPage (`/impacto/:local`)** — número gigante animado "R$ X circularam na {local} este mês" (ex.: Feira da Aurora), clientes únicos, negócios ativos, ranking por categoria. Pensada para ficar no telão durante o pitch.

---

## 6. Edge Function `generate-storefront`

**Entrada:** `multipart/form-data` com `audio` (webm/mp3) e `business_hint` opcional.

**Fluxo:**
1. Transcrever o áudio com Groq Whisper (modelo definido em `GROQ_WHISPER_MODEL`).
2. Enviar a transcrição ao LLM do Groq (modelo em `GROQ_LLM_MODEL`) pedindo **somente JSON** no formato abaixo.
3. Validar o JSON; se inválido, tentar 1 vez de novo; se falhar, devolver erro amigável.

**Formato de saída:**
```json
{
  "name": "Tranças da Cida",
  "category": "beleza",
  "description": "Texto curto, acolhedor, em pt-BR, até 280 caracteres.",
  "services": [{ "name": "Box braids", "price": 180 }],
  "opening_hours": "Ter a Sáb, 9h às 18h",
  "whatsapp": "81999999999"
}
```

**Prompt do LLM (diretrizes):**
- Escrever em português do Brasil, tom acolhedor e valorizando o trabalho.
- **Nunca inventar** preço, telefone ou horário que não foi dito — usar `null`.
- `category` deve ser uma das categorias permitidas.

**Fallback de demo:** se `VITE_DEMO_MODE=true` e a chamada falhar, usar um áudio pré-gravado e uma resposta JSON fixa em `src/lib/demoFixtures.ts`. A demo não pode depender da internet do evento.

---

## 7. Design e identidade

- **Mobile-first** (a demo roda no celular; o contador roda no telão).
- Uso ao ar livre, na feira, com sol: **alto contraste**, textos grandes e poucos toques por tarefa.
- Visual que **valoriza a identidade negra com orgulho e contemporaneidade**: cores quentes e vibrantes (terracota, dourado, verde profundo, preto), tipografia forte, fotos reais de pessoas negras e de seus negócios.
- **Evitar estereótipos** e clichês visuais (nada de "tribal" genérico ou caricaturas).
- Acessibilidade: contraste AA, botões grandes (≥ 44px), textos alternativos nas imagens, fonte mínima 16px.
- Linguagem da interface: **pt-BR**, simples, direta, sem jargão técnico.

---

## 8. Convenções de código

- **Comentários e docstrings sempre em inglês.**
- Textos da interface em pt-BR.
- TypeScript estrito; sem `any` sem justificativa.
- Componentes funcionais + hooks; um componente por arquivo.
- Nomes de arquivos/componentes em inglês (PascalCase para componentes).
- Moeda sempre com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Não adicionar bibliotecas além da stack sem necessidade clara.

---

## 9. Privacidade e ética (LGPD) — obrigatório

- Origem racial é **dado pessoal sensível** (LGPD, art. 5º, II). Por isso:
  - O selo é do **negócio**; **não** criar campo de raça em perfil de pessoa/consumidor.
  - Consentimento **explícito** (`ConsentCheckbox`, desmarcado por padrão) antes de solicitar o selo, com texto claro de finalidade.
  - Botão para o empreendedor retirar o selo e excluir os dados.
- Avaliações só com check-in; negativas vão para moderação.
- **Nenhum pagamento real** no MVP — cashback é saldo fictício, sempre rotulado como "simulado" na interface.
- Nunca expor chaves no front-end; nunca commitar `.env`.

---

## 10. Variáveis de ambiente (`.env.example`)

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_DEMO_MODE=true

# Edge Function secrets (supabase secrets set ...)
GROQ_API_KEY=
GROQ_WHISPER_MODEL=whisper-large-v3
GROQ_LLM_MODEL=
```

---

## 11. Comandos

```bash
npm install
npm run dev                 # front-end local
supabase start              # Supabase local
supabase db reset           # apply migrations + seed
supabase functions serve generate-storefront
npm run build
```

---

## 12. Seed da demo (`supabase/seed.sql`)

- 1 local: **Feira da Aurora**, Rua da Aurora, Recife — `lat -8.0600, lng -34.8800` (aproximado; conferir no OpenStreetMap). Na tabela `neighborhoods`, `name = 'Feira da Aurora'`.
- 8 barracas `verified` distribuídas ao longo da Rua da Aurora, a até ~500 m do ponto central (beleza, comida, moda, serviços, cultura). Incluir a barraca de turbantes e tranças da **Cida** e a de camisetas do **Kauê**. **Usar expositores reais apenas com autorização**; caso contrário, nomes fictícios.
- 1 desafio do mês ativo: "3 negócios, R$ 15 de cashback", patrocinador **fictício**.
- ~30 check-ins espalhados no mês para o contador começar com um número realista.
- 3 usuários de teste: `lucas@demo.test` (consumidor), `cida@demo.test` (empreendedora, barraca de turbantes e tranças) e `kaue@demo.test` (empreendedor, camisetas afro-pernambucanas).

---

## 13. Ordem de construção (fases)

Concluir e testar cada fase antes de avançar.

1. **Base** — Vite + Tailwind + Router + cliente Supabase + migration + seed. ✅ concluída
2. **Tela 1 e 2** — mapa, lista, página do negócio (dados do seed).
3. **Check-in + Tela 3** — QR scanner, registro de valor, progresso do desafio, cashback simulado.
4. **Tela 6** — contador com Realtime (testar abrindo em duas abas).
5. **Tela 4** — gravação de áudio + Edge Function + prévia editável + consentimento.
6. **Tela 5** — painel do empreendedor + QR para imprimir.
7. **Polimento** — modo demo/fallback, acessibilidade, estados de loading/erro, responsividade.

---

## 14. Fora do escopo (não construir)

- Pagamentos reais, Pix, integração bancária.
- Chat interno (usar link do WhatsApp).
- Painel de moderação completo (basta marcar `pending_moderation`).
- Múltiplas cidades, notificações push, app nativo.

---

## 15. Definição de pronto

- [ ] Os 3 momentos "uau" funcionam do início ao fim no celular.
- [ ] Modo demo funciona **sem internet** para a vitrine por voz.
- [ ] Contador atualiza ao vivo em outra tela após um check-in.
- [ ] Consentimento LGPD presente e funcional.
- [ ] Nenhuma chave exposta no bundle do front-end.
- [ ] Interface 100% em pt-BR; comentários de código em inglês.
