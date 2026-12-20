# Plano de movimento e animações — StudioFy

**Data:** 2026-12-20
**Status:** aprovado; implementação na branch `feat/motion-ui` (fundação, fluxo
público, dashboard, relatórios, agendamentos, Equipe, Serviços, Clientes,
Configurações e console). O protótipo continua como referência visual.
**Protótipo:** [docs/prototipos/animacoes-studiofy.html](./prototipos/animacoes-studiofy.html)

## 1. Objetivo

Fazer o StudioFy parecer mais moderno, fluido e "caro" sem perder a rapidez que um
agendamento precisa ter. O alvo é a percepção de produto bem cuidado: o profissional
sente o painel vivo e rápido; o cliente sente o agendamento guiado, leve e confiável.

A animação deve reforçar três mensagens:

1. **O sistema respondeu** — clique, seleção, envio e cópia têm feedback imediato.
2. **O fluxo está avançando** — cada etapa do agendamento parece uma passagem natural
   para a próxima, não uma troca seca de tela.
3. **O resultado é motivo de orgulho** — o painel mostra números e agenda com
   movimento; a confirmação do cliente tem uma celebração discreta.

O que **não** queremos: animação que atrasa o uso, que compete com o conteúdo, que
repete sem parar em botões, ou que faça o app parecer um template genérico.

## 2. O que já existe

O StudioFy já tem uma boa base de movimento discreto:

- fade de página de 220ms (`.animate-page`);
- modais com fade + subida de 220ms e saída animada pelo `useAnimatedClose`;
- gaveta mobile deslizando de 240ms;
- press de botão (`active:scale-*`) e transições de 150ms;
- `prefers-reduced-motion` desligando animações e transições;
- contraste da cor do estabelecimento calculado em código.

O que falta para o salto de percepção:

- transições orquestradas entre etapas do fluxo público;
- entrada escalonada (stagger) de cards, listas e seções;
- números que contam ao carregar e gráficos que crescem;
- feedback de cópia, toque e seleção mais rico;
- celebração discreta na confirmação;
- estados de carregamento com shimmer em vez de blocos parados;
- microinterações consistentes em todos os formulários e modais.

## 3. Princípios de movimento

1. **Propósito primeiro.** Cada animação responde a uma pergunta: isso indica uma
   ação, uma mudança de estado ou uma chegada de informação?
2. **Rápido e interrompível.** Nenhuma animação passa de 450ms em controles. O usuário
   não espera a animação terminar para agir.
3. **Só transform e opacity.** Animamos posição, escala, rotação e opacidade. Evitamos
   animar largura, altura, margem e layout em elementos grandes.
4. **Uma coisa por vez.** O botão tem feedback próprio; o conteúdo tem entrada
   própria. Não animamos o botão, o card, a lista e o fundo no mesmo clique.
5. **Contraste e white-label.** A animação usa a cor do estabelecimento via variável
   CSS e respeita o cálculo de contraste já existente.
6. **Acessível por padrão.** `prefers-reduced-motion` sempre desliga o movimento
   decorativo. Nada pisca, nada bloqueia foco e nada esconde conteúdo sem fallback.
7. **Sensação de mola, não de mola de brinquedo.** Usamos curvas suaves de saída
   (`cubic-bezier(0.16, 1, 0.3, 1)`) e spring só em check, modal e confirmação.
8. **Mobile primeiro.** A animação não pode causar rolagem horizontal nem custar frame
   em celular intermediário.

## 4. Linguagem de movimento

### 4.1 Níveis

| Nível        | Onde aparece                                      | Sensação                     |
| ------------ | ------------------------------------------------- | ---------------------------- |
| Ambiente     | fundo do hero e do login                          | presença premium, bem lenta  |
| Estrutural   | troca de página, etapa do fluxo, modal, gaveta     | fluidez e continuidade       |
| Entrada      | cards, listas, seções e skeletons                | conteúdo chegando organizado |
| Feedback     | botão, seleção, toggle, cópia, toast              | resposta imediata            |
| Dados        | contadores, barras, gráficos                      | informação ganhando vida     |
| Celebração   | confirmação do agendamento                       | recompensa discreta          |
| Carregamento | skeleton shimmer e spinner                        | o sistema está trabalhando   |

### 4.2 Tokens iniciais

| Token              | Valor                                      | Uso                                  |
| ------------------ | ------------------------------------------ | ------------------------------------ |
| `--motion-instant` | `100ms`                                    | hover, foco, cor                   |
| `--motion-fast`    | `150ms`                                    | botão, chip, toggle                |
| `--motion-base`    | `220ms`                                    | modal, popover, troca simples      |
| `--motion-slow`    | `350ms`                                    | entrada de card e etapa            |
| `--motion-celebrate` | `700ms`                                  | check e confirmação                |
| `--ease-out`       | `cubic-bezier(0.16, 1, 0.3, 1)`           | entradas e saídas suaves           |
| `--ease-spring`    | `cubic-bezier(0.34, 1.56, 0.64, 1)`       | check, modal, celebrate            |
| `--ease-standard`  | `cubic-bezier(0.4, 0, 0.2, 1)`            | transições de estado               |
| `--motion-stagger` | `60ms`                                     | atraso entre itens de uma lista    |
| `--motion-distance` | `12px`                                    | subida de entrada                  |

### 4.3 Regras de uso

- **Hero:** texto e cards entram em stagger de 80ms; o fundo tem movimento lento de
  18–24s, opcional e desligado no mobile/reduced-motion.
- **Etapas do fluxo:** painel atual sai com fade/translate curto e o próximo entra com
  translate de 18px + fade em 350ms. A barra de progresso acompanha em 420ms.
- **Listas:** primeiro card entra em 0ms, o segundo em 60ms, o terceiro em 120ms etc.
  Nunca mais de 6 itens em stagger para não parecer lento.
- **Números:** contam de 0 ao valor em 700–900ms com ease-out; em reduced-motion,
  aparecem no valor final imediatamente.
- **Gráficos:** barras crescem de 0 até o valor em 700ms, com stagger de 50ms.
- **Confirmação:** check com escala de mola, anel de pulso e confete curto (900ms).
  Confete desaparece; não é loop.
- **Modais:** entrada 220ms, saída 150ms; o modal de formulário não fecha por clique
  no overlay (regra já existente).
- **Toasts:** entram de baixo para cima com fade em 220ms e somem em 180ms.

## 5. Stack recomendada

### 5.1 CSS/Tailwind primeiro

A maior parte das animações é CSS puro, como já acontece hoje:

- keyframes para entrada de página, modal, etapa e check;
- classes de stagger com `--i` e `animation-delay`;
- transições de hover, press e seleção;
- shimmer de skeleton;
- `@media (prefers-reduced-motion: reduce)` global.

Isso mantém o app leve e evita uma dependência nova para efeitos simples.

### 5.2 `motion` (Framer Motion) para orquestração

Para o que CSS não faz bem — `AnimatePresence`, transições entre rotas, layout
animations, spring físico e controle fino de sequência — a recomendação é avaliar a
adoção de `motion` (o pacote atual do Framer Motion) com `LazyMotion` +
`domAnimation`.

- **Prós:** transições de etapa/rota e modal mais naturais, API declarativa, spring
  consistente, menos código manual.
- **Contras:** bundle adicional e uma dependência a mais.
- **Recomendação:** validar primeiro a linguagem com o protótipo sem dependências;
  se a direção for aprovada, adotar `motion` apenas nas telas de maior impacto
  (fluxo público, modais e transições de página), mantendo microinterações em CSS.
  O bundle deve ser medido antes/depois com `npm run build`.

### 5.3 Sem bibliotecas de gráfico

Os gráficos do relatório são barras CSS; a animação de altura e o count-up não pedem
uma biblioteca de gráficos. Se um dia houver linha/área, aí sim avaliamos.

## 6. Mapa de prioridade por tela

| Prioridade | Tela                             | O que anima                                                                 | Impacto | Complexidade |
| ---------- | -------------------------------- | --------------------------------------------------------------------------- | ------- | ------------ |
| P0         | Fluxo público (serviço → sucesso) | etapas, progresso, seleção, datas, horários, dados, check e confete        | alto    | média        |
| P0         | Dashboard do painel               | contadores, cards em stagger, copiar convite, gráfico de hoje               | alto    | baixa        |
| P1         | Relatórios                        | contadores, barras, evolução diária, filtros com crossfade                 | alto    | baixa        |
| P1         | Agendamentos                      | lista em stagger, troca lista/calendário, mês do calendário, cartões        | alto    | média        |
| P1         | Modais de agendamento             | entrada/saída, seleção de slot, loading, sucesso                           | médio   | baixa        |
| P2         | Equipe, Serviços e Clientes       | linhas em stagger, hover, toggle, estados vazios                             | médio   | baixa        |
| P2         | Configurações                     | aba deslizante, preview de cor, save com feedback                            | médio   | baixa        |
| P2         | Ajuda (painel e público)          | abertura com spring, acordeão, backdrop                                      | médio   | baixa        |
| P2         | Login e provisionamento           | hero com entrada, foco de campo, loading, sucesso                            | médio   | baixa        |
| P3         | Console da plataforma             | KPIs, tabela em stagger, modal, tabela de auditoria                         | baixo   | baixa        |

## 7. Componentes e hooks reutilizáveis

- `AnimatedNumber` — conta de 0 até o valor, com fallback reduced-motion.
- `Reveal` — wrapper com fade + subida ao entrar no viewport; aceita delay/índice.
- `StaggerList` — aplica `--i` e atraso em uma lista de filhos.
- `PageTransition` — troca de rota com fade/translate curto, mantendo o wrapper por
  `pathname` como já existe.
- `SuccessCheck` — check com mola + anel de pulso.
- `CelebrationBurst` — confete curto, sem loop, desligado em reduced-motion.
- `Skeleton` — shimmer compartilhado para cards, listas e tabelas.
- `Modal` — overlay + painel com entrada/saída e regra de não fechar por overlay em
  formulários.
- `Toast` — entrada/saída consistente para cópia, erro e sucesso.
- `useReducedMotion` — hook para decisões em JS (contadores e confete).
- `MotionConfig`/`LazyMotion` — se `motion` for adotado.

## 8. Fases de implementação

### Fase 0 — Fundação (sem mudar a experiência)

- Criar tokens de movimento em CSS/Tailwind.
- Atualizar `DESIGN_GUIDELINES.md` com os níveis, tokens e exceções.
- Criar `Reveal`, `StaggerList`, `AnimatedNumber`, `Skeleton` e `SuccessCheck`.
- Definir o orçamento de performance e o teste de reduced-motion.
- Validar o protótipo com o usuário.

**Aceite:** componentes reutilizáveis, documentação atualizada e nenhum aumento
perceptível de bundle.

### Fase 1 — Fluxo público

- Transição entre as etapas de serviço, profissional, horário, dados e confirmação.
- Stagger de serviços, profissionais, datas e horários.
- Hover/seleção com feedback tátil.
- Loading de envio e sucesso com check + confete curto.
- Entrada do hero e dos cards de informação.

**Aceite:** usuário completa o agendamento sem esperar animação; em 390px não há
rolagem horizontal; `prefers-reduced-motion` desliga tudo que é decorativo.

### Fase 2 — Dashboard e relatórios

- Contadores animados nos cards e nos relatórios.
- Cards e seções em stagger.
- Barras do gráfico e evolução diária crescendo.
- Feedback de copiar convite.
- Transição suave ao trocar o período/filtro.

**Aceite:** números corretos, sem layout shift; gráficos acessíveis por título/tooltip;
contadores não remontam a cada fetch.

### Fase 3 — Listas, formulários e modais

- Agendamentos, calendário, equipe, serviços, clientes e configurações.
- Modais de agendamento com entrada/saída e seleção de slot.
- Toasts, toggles, estados vazios e skeletons.
- Ajuda contextual com abertura mais suave.

**Aceite:** ações continuam imediatas; foco e Esc preservados; nenhuma lista longa
anima itens além dos 6 primeiros.

### Fase 4 — Console e polimento

- Console da plataforma, tabelas, KPIs e modais restantes.
- Revisão de performance, acessibilidade, contraste e white-label.
- Medição de Core Web Vitals e bundle.

## 9. Acessibilidade e performance

- `prefers-reduced-motion` desliga animações e transições decorativas; contadores e
  confete consultam o mesmo sinal em JS.
- Não esconder informações essenciais atrás de animação. Se o JS falhar, o conteúdo
  continua legível.
- Nada de scroll hijacking, parallax pesado, autoplay de áudio ou flashes.
- Animar apenas `transform` e `opacity`; usar `will-change` com parcimônia.
- Evitar animar listas grandes: limitar o stagger aos primeiros itens visíveis.
- Interações de formulário não podem ser bloqueadas por animação.
- Testar em 390px e em um aparelho Android intermediário, não só no desktop.
- Orçamento inicial: live bundle sem aumento superior a ~40KB gzip; LCP e INP sem
  regressão perceptível; CLS próximo de zero.
- Toda animação nova deve passar pelo checklist atualizado em `DESIGN_GUIDELINES.md`.

## 10. Testes e critérios de aceite

- Suíte Vitest e E2E atual continuam verdes.
- Playwright: fluxo público completo com animações ligadas e desligadas
  (`emulateMedia({ reducedMotion: 'reduce' })`).
- Verificação de 390px sem `scrollWidth > innerWidth`.
- Captura de screenshots antes/depois para revisão visual.
- Verificação de que o valor final dos contadores é o valor real da API.
- Verificação de que o modal não fecha por clique no overlay de formulário.
- Build comparado antes/depois (tamanho dos chunks).

## 11. Riscos e mitigação

| Risco                         | Mitigação                                                              |
| ----------------------------- | ---------------------------------------------------------------------- |
| Animar demais e cansar        | poucos elementos por tela, duração curta, nada de loop em controle     |
| Performance no celular        | transform/opacity, listas curtas, medir em dispositivo real           |
| Bundle maior                  | CSS-first; `motion` só se compensar; medir chunks                      |
| Contraste em white-label      | usar variáveis do tenant e o cálculo já existente                     |
| Layout shift                  | animar opacidade/transform, reservar altura dos skeletons              |
| Acessibilidade                | reduced-motion, foco visível, Esc, labels e teste com teclado          |
| Animação interromper o usuário | nenhuma ação espera animação; cliques podem interromper                |

## 12. O que não vamos fazer

- Confete em toda ação, bounce em botões, animação infinita em card.
- Parallax pesado, scroll hijacking, cursor customizado e efeitos 3D no conteúdo.
- Animação que altere cor do estabelecimento sem passar pelo cálculo de contraste.
- Carrossel automático ou "loading" artificial para parecer moderno.
- Dependência de animação para o sistema ser compreendido.

## 13. Decisões para aprovar

1. **Intensidade:** discreta-premium (recomendada) ou mais "show"?
2. **Celebração:** confete curto na confirmação do cliente, sim ou não?
3. **Ambiente:** fundo com movimento lento no hero/login pode, sim ou não?
4. **Biblioteca:** CSS-first com `motion` só onde precisar (recomendado) ou já adotar
   `motion` em todo o fluxo?
5. **Prioridade:** começamos pelo fluxo público, pelo painel ou pelos dois (P0)?

## 14. Próximo passo

Com o protótipo aprovado, a Fase 0 vira uma PR pequena e isolada: tokens,
componentes reutilizáveis, documentação e testes. Só depois entramos nas telas, uma
fase por vez, com screenshots e validação em mobile.

## 15. Implementação atual (branch `feat/motion-ui`)

- **Fase 0 concluída:** tokens em `frontend/src/index.css`; `useReducedMotion`,
  `AnimatedNumber`, `Reveal`, `AmbientBackground`, `ConfettiBurst`; documentação
  atualizada em `DESIGN_GUIDELINES.md`.
- **P0 concluído:** fluxo público com entradas em sequência, passos animados,
  seleção com feedback, success com check/anel/confete e fundo ambiente na landing;
  dashboard com contadores, cards em sequência e destaque no topo.
- **P1 concluído:** relatórios com contadores, barras animadas, gráfico diário e
  seções com reveal; agendamentos com cartões em sequência e transição
  lista/calendário.
- **P2/P3 concluído:** Equipe, Serviços, Clientes e Configurações receberam
  cabeçalho/entrada em sequência, listas com stagger e troca de aba animada; o
  console ganhou entrada no cabeçalho, cards de resumo e seção de contas. A Ajuda
  já usava os modais animados existentes.
- **Refinamentos finais:** contadores do console, itens de auditoria em sequência,
  conteúdo do FAQ da Ajuda ao abrir e botão flutuante com entrada discreta.
- **Ainda não aplicado:** animação por linha na tabela desktop da console e adoção
  opcional de `motion`.
- **Dependência nova:** nenhuma. A implementação usa CSS e componentes React; a
  adoção de `motion` continua opcional para uma etapa futura.

## 16. Backlog futuro — página de Clientes como mini-CRM

Ideia registrada para trabalhar depois, fora do escopo de movimento: transformar a
página de Clientes em uma ferramenta de retorno. A primeira versão mostraria a última
visita, serviço/profissional do último atendimento, total de visitas e próximo
agendamento, além de um botão individual para abrir o WhatsApp com uma mensagem
pronta. “Transmissão” em massa fica para uma fase futura, somente com API oficial do
WhatsApp, consentimento/opt-in e opt-out.

Detalhes, fases, permissões, possíveis migrations e decisões pendentes em
[IDEIA_CLIENTES_CRM.md](./IDEIA_CLIENTES_CRM.md).
