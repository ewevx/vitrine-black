# Pitch — Circula (4 minutos)
 
Tema do hackathon: **Inovação Negra**. Local do piloto: **Feira da Aurora**, Rua da Aurora, Recife.
Dados e fontes: `docs/dados.md`. Textos da interface: `src/lib/copy.ts`.
 
---
 
## Frase de abertura (a tese)
 
> **Circula transforma a vontade de apoiar empreendedores negros em compra de verdade, que dá para medir.**
 
---
 
## Slides (6, texto mínimo, letra grande, alto contraste)
 
| # | Slide | Conteúdo na tela | Tempo |
|---|---|---|---|
| 1 | **O problema** | Foto/ilustração de barraca na feira. "55,5% dos brasileiros são negros (IBGE 2022). 52,3% dos pequenos negócios são de empreendedores negros (Sebrae). Mas recebem 56% da renda dos brancos." | 0:00–0:50 |
| 2 | **A solução: 3 pilares** | Três ícones: **Vitrine em 2 minutos** · **Desafio do Mês** · **Contador de impacto** | 0:50–1:20 |
| 3 | **Demonstração** | Slide só com "Ao vivo". Depois troca para o app no celular e o telão da Tela 6 | 1:20–3:00 |
| 4 | **Como se sustenta** | Patrocinador financia o desafio · relatório de impacto · parcerias da feira. "Grátis para quem vende." | 3:00–3:25 |
| 5 | **Selo e LGPD** | "O selo é do negócio, não da pessoa." Autodeclaração + consentimento + 2 negócios confirmam + sair quando quiser | 3:25–3:50 |
| 6 | **Próximo passo** | "Piloto na Feira da Aurora." QR do app. Contato da equipe | 3:50–4:00 |
 
Regras de design: preto, terracota, dourado, verde profundo. Fonte mínima 28 pt. Nada de clichê "tribal". Fotos reais só com autorização; sem isso, ilustração.
 
---
 
## Roteiro falado (≈ 4 min, 540 palavras)
 
**[Slide 1 · 0:00]**
Todo sábado, na Feira da Aurora, a Cida monta a barraca de turbantes e tranças. Ela vende bem para quem já a conhece. Quem passa pela primeira vez, quase nunca descobre que ali tem uma empreendedora negra, e quase nunca volta.
 
Ela não está sozinha. O Censo de 2022 mostra que 55,5% dos brasileiros são negros. O Sebrae mostra que somos maioria entre quem empreende: 52,3% dos pequenos negócios. Mas esses empreendedores recebem cerca de 56% da renda dos donos de negócio brancos.
 
Falta visibilidade sem esforço para quem vende, um motivo para voltar para quem compra, e prova de impacto para quem financia.
 
**[Slide 2 · 0:50]**
O Circula resolve isso com três pilares. Primeiro, a **vitrine em 2 minutos**: a pessoa fala, e a página nasce. Segundo, o **Desafio do Mês**: comprar em 3 barracas diferentes. Terceiro, o **contador de impacto**: quanto dinheiro circulou na feira.
 
**[Slide 3 · 1:20 · demonstração]**
Vou mostrar os três.
 
*Uau 1.* "Esta é a Cida." *(toca o áudio de 20 s)* Ela só respondeu três perguntas. Olha: nome, serviços, preços e horário. Ela confere, edita se quiser, e publica. Sem formulário.
 
*Uau 2.* "Agora eu sou o Lucas, e acabei de comprar na barraca da Cida." *(escaneia o QR, escolhe R$ 20)* O app avisa: "2 de 3! Falta 1 barraca para R$ 15." A barra do desafio andou.
 
*Uau 3.* "Olhem o telão." *(o número sobe)* Esse é o dinheiro que circulou na Feira da Aurora este mês, atualizando a cada check-in.
 
**[Slide 4 · 3:00]**
Para quem vende, é grátis. Quem paga é quem quer apoiar: marcas patrocinam o desafio do mês, e o contador vira relatório de impacto para patrocínio e editais, que é o que o Kauê, estampador de camisetas, precisa. Hoje o cashback é de demonstração, sem dinheiro real. É o que o piloto vai testar.
 
**[Slide 5 · 3:25]**
Origem racial é dado sensível pela LGPD. Por isso o selo é do negócio, não da pessoa. O expositor declara, marca o consentimento e dois negócios com selo confirmam. Ele pode retirar o selo e apagar os dados quando quiser. E só avalia quem fez check-in.
 
**[Slide 6 · 3:50]**
Queremos levar o Circula para a Feira da Aurora e medir se quem descobre uma barraca volta. Obrigado.
 
---
 
## Marcação da demonstração (quem faz o quê)
 
| Momento | Quem | Ação | Plano B |
|---|---|---|---|
| Uau 1 | Pessoa C fala; Pessoa B toca na tela | Toca o áudio `public/demo/cida.webm` → "Criando sua vitrine..." → prévia | `VITE_DEMO_MODE=true` usa a resposta fixa, sem internet |
| Uau 2 | Pessoa C fala; Pessoa B escaneia | QR da barraca da Cida → R$ 20 → aviso de progresso | Vídeo de backup (Ewerton grava na Sprint 6) |
| Uau 3 | Telão | Tela 6 aberta em outro aparelho/aba, já logada | Dois números ensaiados: antes e depois do check-in |
 
Antes de subir: abrir o telão e o celular **uma vez**, fazer um check-in de teste com outro usuário (não o `lucas@demo.test` da demo) e confirmar que o contador sobe.
 
---
 
## Áudio da Cida (20 s) → `public/demo/cida.webm`
 
Texto para ler com naturalidade, no ritmo de quem está na feira. **Os valores têm que ser iguais aos do `demoFixtures.ts` do Ewerton:** combinar com ele antes de gravar. Barraca e valores são **fictícios** (nome e preços de demonstração).
 
> "Oi! Minha barraca é a **Tranças da Cida**. Eu faço **tranças box braids por cento e oitenta reais** e também vendo **turbantes e brincos afro**. Tô na feira de **terça a sábado, das nove às dezoito**."
 
Dicas: gravar em lugar silencioso, celular a um palmo da boca, 2–3 tentativas. Exportar em `webm` (Chrome: gravador do próprio navegador ou `MediaRecorder`). Não dizer o WhatsApp no áudio (o modelo deve devolver `null` quando não for dito).
 
---
 
## Perguntas prováveis da banca
 
**"O cashback é de verdade?"**
Não. No MVP é de demonstração, rotulado assim em toda a interface. Pagar de verdade é o passo seguinte, com um parceiro financeiro e patrocinador.
 
**"Como vocês sabem que o negócio é de pessoa negra? Qualquer um pode se declarar."**
O selo exige autodeclaração, consentimento e confirmação de 2 negócios que já têm selo. É a validação pela própria comunidade. Não pedimos documento de ninguém, por causa da LGPD.
 
**"Por que não é um selo no perfil da pessoa?"**
Raça é dado pessoal sensível (LGPD, art. 5º, II). O selo é do negócio, só com consentimento, e dá para retirar e apagar tudo. Quem compra não informa raça.
 
**"Vocês validaram com usuários?"**
Ainda não com entrevistas. Criamos proto-personas por dedução e fizemos teste simulado (percurso cognitivo e heurísticas de Nielsen), que gerou 8 correções já aplicadas. O piloto na Feira da Aurora testa as 4 hipóteses.
 
**"Os números do contador são reais?"**
São de demonstração (seed com barracas e check-ins fictícios). Em produção vêm dos check-ins reais.
 
**"Como o Circula ganha dinheiro?"**
Quem vende não paga. Patrocinadores financiam o desafio do mês e recebem relatório de impacto. Ainda é hipótese a testar no piloto.
 
**"E se alguém fizer check-in sem comprar?"**
Hoje o valor é informado por quem faz o check-in e só vale 1 por barraca por dia. No piloto, a confirmação do pagamento (Pix) é o próximo passo.
 
**"Por que áudio?"**
Quem vende na feira não tem tempo para cadastro. Falar é o jeito mais rápido, e a IA só estrutura o que a pessoa disse: nunca inventa preço, telefone ou horário.
 
---
 
## Cronograma da Pessoa C
 
| Horário | Tarefa | Status |
|---|---|---|
| Antes das 11h45 | `src/lib/copy.ts` na branch `pitch` e merge no checkpoint de 11h55 | ☐ |
| Sprint 3 | `docs/dados.md` fechado, preencher o dado de Recife/PE se achar fonte | ☐ |
| Sprint 4 | Slides e `docs/pitch.md` | ☐ |
| Sprint 5 | Áudio da Cida em `public/demo/cida.webm` (combinar texto com o Ewerton) | ☐ |
| Sprint 6 | Revisão de acessibilidade (abaixo) + 2 ensaios cronometrados | ☐ |
| Entrega | Enviar na plataforma do hackathon antes das 16h00 | ☐ |
 
---
 
## Checklist de acessibilidade (Sprint 6)
 
Abrir cada tela no **celular, ao ar livre ou com brilho alto**.
 
- [ ] Contraste AA: texto normal ≥ 4,5:1; texto grande ≥ 3:1 (testar com o inspetor do Chrome)
- [ ] Botões e áreas de toque ≥ 44 × 44 px
- [ ] Fonte mínima 16 px; nada de texto cinza claro sobre fundo claro
- [ ] Toda imagem tem texto alternativo (`copy.business.photoAlt`)
- [ ] Selo: toque abre "O que é o selo?" com 2 linhas
- [ ] Check-in: R$ 10/20/30/50 + "Outro valor"; duplicado bloqueado com a mensagem certa
- [ ] Aviso "2 de 3! Falta 1 barraca para R$ 15." com link para Meu desafio
- [ ] A interface diz **"cashback de demonstração"** (nunca "simulado")
- [ ] Vitrine por voz mostra as 3 perguntas, estado "gerando", aviso "confira antes de publicar"
- [ ] Consentimento: desmarcado por padrão, resumo de 1 linha + "ler mais"
- [ ] Painel: botão "Mostrar QR em tela cheia" funciona
- [ ] Telão (Tela 6): número legível a 5 metros
- [ ] Nenhum texto em inglês na interface
Problemas encontrados vão como lista para a Pessoa B (arquivo, tela, o que está errado).
 