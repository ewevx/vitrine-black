/**
 * All user-facing text of the Circula interface (pt-BR).
 *
 * Owner: `pitch` branch. The front-end imports from here and must not
 * hardcode UI strings in components.
 *
 * Writing rules: simple, direct, no technical jargon, large-text friendly.
 * The cashback is always called "cashback de demonstração" (never "simulado").
 */

import type { Category } from '../types'

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

/** Formats a whole-real amount, e.g. 15 -> "R$ 15". */
const money = (value: number): string => brl.format(value)

// ---------------------------------------------------------------------------
// Basics
// ---------------------------------------------------------------------------

export const app = {
  name: 'Circula',
  tagline: 'Apoie quem faz a Feira da Aurora acontecer.',
  pilotPlace: 'Feira da Aurora',
  pilotAddress: 'Rua da Aurora, Recife',
} as const

export const common = {
  loading: 'Carregando...',
  retry: 'Tentar de novo',
  back: 'Voltar',
  close: 'Fechar',
  confirm: 'Confirmar',
  cancel: 'Cancelar',
  save: 'Salvar',
  edit: 'Editar',
  readMore: 'Ler mais',
  genericError: 'Algo não deu certo. Tente de novo em instantes.',
  offline: 'Você está sem internet. Tente de novo quando voltar a conexão.',
} as const

/** Demo disclaimer: no real money moves in the MVP. */
export const demo = {
  cashbackLabel: 'cashback de demonstração',
  notice: 'Nenhum dinheiro de verdade é movimentado. O cashback é de demonstração.',
  badge: 'Modo demonstração',
} as const

export const nav = {
  map: 'Feira',
  myChallenge: 'Meu desafio',
  myStall: 'Minha barraca',
  impact: 'Impacto',
} as const

export const categoryLabels: Record<Category, string> = {
  beleza: 'Beleza',
  comida: 'Comida',
  moda: 'Moda',
  servicos: 'Serviços',
  cultura: 'Cultura',
  outros: 'Outros',
}

// ---------------------------------------------------------------------------
// Screen 1 — Map
// ---------------------------------------------------------------------------

export const map = {
  title: 'Barracas da Feira da Aurora',
  filterAll: 'Todas',
  listTitle: 'Barracas perto de você',
  empty: 'Nenhuma barraca nesta categoria por enquanto.',
  loadError: 'Não conseguimos carregar as barracas.',
} as const

/** Banner shown at the top of the map. */
export const challengeBanner = (required: number, cashback: number): string =>
  `Desafio do mês: compre em ${required} barracas diferentes e ganhe ${money(cashback)} de ${demo.cashbackLabel}.`

export const challengeBannerCta = 'Ver meu desafio'

// ---------------------------------------------------------------------------
// Seal "Negócio Negro" (the seal belongs to the business, never to a person)
// ---------------------------------------------------------------------------

export const seal = {
  label: 'Negócio Negro',
  title: 'O que é o selo?',
  /** Exactly two lines, as required by the usability test. */
  line1: 'Esta barraca é de uma pessoa negra, que declarou isso e autorizou mostrar a informação.',
  line2: 'Outros 2 negócios com selo confirmaram antes de ele aparecer aqui.',
  pendingLabel: 'Selo em análise',
} as const

// ---------------------------------------------------------------------------
// Screen 2 — Business page
// ---------------------------------------------------------------------------

export const business = {
  servicesTitle: 'O que vende',
  hoursTitle: 'Dias e horários',
  hoursUnknown: 'Horário não informado',
  priceUnknown: 'Preço a combinar',
  whatsappCta: 'Chamar no WhatsApp',
  checkinCta: 'Fiz check-in',
  reviewsTitle: 'Avaliações de quem comprou',
  reviewsRule: 'Só quem fez check-in na barraca pode avaliar.',
  reviewsEmpty: 'Ainda não há avaliações. Seja a primeira pessoa a comprar e avaliar!',
  notFound: 'Não encontramos essa barraca.',
  photoAlt: (businessName: string, n: number): string => `Foto ${n} da barraca ${businessName}`,
} as const

// ---------------------------------------------------------------------------
// Check-in (QR scanner + amount modal)
// ---------------------------------------------------------------------------

/** Quick amounts, in reais. The UI also offers "other amount". */
export const QUICK_AMOUNTS = [10, 20, 30, 50] as const

export const checkin = {
  scanTitle: 'Escaneie o QR da barraca',
  scanHelp: 'Aponte a câmera para o QR code que está na barraca.',
  cameraDenied: 'Precisamos da câmera para ler o QR. Libere o acesso nas configurações do navegador.',
  invalidQr: 'Esse QR não é de uma barraca do Circula.',
  amountTitle: 'Quanto você gastou?',
  otherAmount: 'Outro valor',
  otherAmountLabel: 'Digite o valor em reais',
  otherAmountInvalid: 'Digite um valor maior que zero.',
  submit: 'Confirmar check-in',
  submitting: 'Registrando...',
  success: 'Check-in feito! Obrigado por apoiar.',
  errors: {
    duplicate: 'Você já fez check-in nesta barraca hoje. Volte amanhã!',
    auth: 'Entre na sua conta para fazer check-in.',
    unknown: 'Não deu certo. Tente de novo.',
  },
} as const

/**
 * Notice shown right after a check-in.
 * Examples: "2 de 3! Falta 1 barraca para R$ 15" / "Desafio completo! ..."
 */
export const checkinProgressNotice = (
  distinctCount: number,
  required: number,
  cashback: number,
): string => {
  const remaining = required - distinctCount
  if (remaining <= 0) {
    return `Desafio completo! Você ganhou ${money(cashback)} de ${demo.cashbackLabel}.`
  }
  const missing = remaining === 1 ? 'Falta 1 barraca' : `Faltam ${remaining} barracas`
  return `${distinctCount} de ${required}! ${missing} para ${money(cashback)}.`
}

export const checkinProgressLink = 'Ver meu desafio'

// ---------------------------------------------------------------------------
// Screen 3 — My challenge
// ---------------------------------------------------------------------------

export const myChallenge = {
  title: 'Meu desafio',
  progressLabel: (done: number, required: number): string => `${done} de ${required} barracas`,
  toReleaseTitle: 'Cashback a liberar',
  walletTitle: 'Minha carteira',
  walletNote: `Saldo de ${demo.cashbackLabel}. Nenhum dinheiro de verdade.`,
  impactSummary: (total: number, businesses: number): string =>
    `Meu impacto: ${money(total)} em ${businesses} ${businesses === 1 ? 'negócio' : 'negócios'}`,
  historyTitle: 'Meus check-ins',
  historyEmpty: 'Você ainda não fez check-in. Visite uma barraca e comece o desafio!',
  completed: 'Desafio do mês completo!',
  sponsoredBy: (sponsor: string): string => `Patrocínio: ${sponsor}`,
  loginRequired: 'Entre na sua conta para acompanhar seu desafio.',
} as const

// ---------------------------------------------------------------------------
// Screen 4 — Create storefront by voice
// ---------------------------------------------------------------------------

export const storefront = {
  title: 'Crie sua vitrine em 2 minutos',
  intro: 'Grave um áudio respondendo às 3 perguntas abaixo. A gente monta a página da sua barraca.',
  /** The 3-question script shown on screen while recording. */
  script: [
    'Qual o nome da sua barraca?',
    'O que você vende e por quanto?',
    'Em que dias e horários você está na feira?',
  ],
  recorder: {
    idle: 'Toque para gravar',
    recording: 'Gravando... toque para parar',
    done: 'Áudio gravado',
    redo: 'Gravar de novo',
    tip: 'Fale com calma, por uns 30 segundos.',
    micDenied: 'Precisamos do microfone. Libere o acesso nas configurações do navegador.',
  },
  photos: {
    title: 'Fotos da barraca (até 3)',
    add: 'Adicionar foto',
    remove: 'Remover foto',
    limit: 'Você pode enviar até 3 fotos.',
    altHint: 'Descreva a foto em poucas palavras (para quem usa leitor de tela).',
  },
  generate: 'Criar minha vitrine',
  /** Rotating messages while the AI works. */
  generating: [
    'Gerando sua vitrine...',
    'Ouvindo o seu áudio...',
    'Escrevendo a descrição...',
    'Quase pronto...',
  ],
  previewTitle: 'Sua vitrine está pronta',
  previewWarning: 'Confira antes de publicar. Você pode mudar qualquer campo.',
  missingField: 'Não ouvimos essa informação. Preencha se quiser.',
  fields: {
    name: 'Nome da barraca',
    category: 'Categoria',
    description: 'Descrição',
    services: 'O que você vende',
    serviceName: 'Item ou serviço',
    servicePrice: 'Preço (R$)',
    addService: 'Adicionar item',
    openingHours: 'Dias e horários',
    whatsapp: 'WhatsApp (com DDD)',
  },
  descriptionCounter: (used: number): string => `${used} de 280 caracteres`,
  publish: 'Publicar minha vitrine',
  publishing: 'Publicando...',
  published: 'Vitrine publicada! Agora é só mostrar o seu QR.',
  errors: {
    generate: 'Não conseguimos montar sua vitrine agora. Tente gravar de novo.',
    save: 'Não conseguimos publicar. Seus dados continuam aqui, tente de novo.',
    consentRequired: 'Para pedir o selo, marque a autorização abaixo.',
  },
} as const

// ---------------------------------------------------------------------------
// LGPD consent (race is sensitive personal data — LGPD art. 5, II)
// ---------------------------------------------------------------------------

export const consent = {
  /** One-line summary shown next to the checkbox (unchecked by default). */
  summary:
    'Autorizo mostrar que minha barraca é de pessoa negra, só para o selo Negócio Negro no Circula.',
  readMore: 'Ler mais',
  readLess: 'Mostrar menos',
  fullTitle: 'Sobre a sua autorização',
  full: [
    'Para receber o selo Negócio Negro, você declara que o negócio é de uma pessoa negra. Essa informação é um dado pessoal sensível e só é usada com a sua autorização, dada por você, de forma livre e específica.',
    'Para que serve: exclusivamente para mostrar o selo na página da sua barraca e para a confirmação da comunidade (2 negócios com selo precisam apoiar). Não usamos essa informação para anúncios, não vendemos e não repassamos a terceiros.',
    'O selo é do negócio, não do seu perfil pessoal. O Circula não guarda raça ou cor em perfis de pessoas que compram.',
    'Você pode mudar de ideia quando quiser: no painel, use "Retirar selo e excluir meus dados". O selo sai do ar e os dados ligados a ele são apagados.',
  ],
  withdraw: 'Retirar selo e excluir meus dados',
  withdrawConfirm: 'Tem certeza? O selo sai do ar e os dados ligados a ele são apagados.',
  withdrawn: 'Pronto. Seu selo foi retirado e os dados, excluídos.',
} as const

// ---------------------------------------------------------------------------
// Screen 5 — Owner dashboard
// ---------------------------------------------------------------------------

export const dashboard = {
  title: 'Minha barraca',
  checkins: 'Check-ins no mês',
  newCustomers: 'Clientes novos no mês',
  total: 'Recebido pelo Circula no mês',
  totalNote: 'Soma dos valores informados pelos clientes no check-in.',
  qrTitle: 'QR code da sua barraca',
  qrHelp: 'Deixe o QR visível no balcão. O cliente escaneia ao pagar.',
  qrFullscreen: 'Mostrar QR em tela cheia',
  qrPrint: 'Imprimir QR',
  qrExitFullscreen: 'Sair da tela cheia',
  noStorefront: 'Você ainda não criou sua vitrine.',
  createCta: 'Criar minha vitrine',
  sealStatus: {
    verified: 'Selo ativo',
    pending: 'Selo em análise: faltam confirmações de outros negócios.',
  },
} as const

// ---------------------------------------------------------------------------
// Screen 6 — Neighborhood impact (shown on the big screen during the pitch)
// ---------------------------------------------------------------------------

export const impact = {
  /** Headline: "R$ X circularam na Feira da Aurora este mês". */
  headline: (amount: number, place: string): string =>
    `${money(amount)} circularam na ${place} este mês`,
  headlineLead: 'circularam na',
  headlineTail: 'este mês',
  uniqueCustomers: 'pessoas apoiaram',
  activeBusinesses: 'barracas movimentadas',
  byCategoryTitle: 'Por categoria',
  live: 'Ao vivo',
  notFound: 'Não encontramos esse local.',
  footnote: 'Valores informados em check-ins de demonstração.',
} as const
