# Guia visual e de movimento — StudioFy

**Data:** 2026-12-15
**Objetivo:** deixar o StudioFy legível e confiável para um público não técnico,
com prioridade no uso pelo celular.

## 1. Tipografia

- A escala global do Tailwind foi ajustada para o mobile:
  - `text-xxs` = 12px (usar só em metadados raros);
  - `text-xs` = 13px;
  - `text-sm` = 15px;
  - `text-base` = 16px (corpo e formulários).
- Títulos de página: `text-3xl` (30px) no painel e nas perguntas principais do
  agendamento público.
- Rótulos de formulário usam `text-sm`; textos de apoio usam no mínimo
  `text-zinc-500`. Evitar `text-zinc-400` para conteúdo, pois derruba o contraste.
- Campos de formulário usam `text-base` (16px). No iPhone isso evita o zoom
  automático ao focar o campo.

## 2. Cor do estabelecimento e contraste

O StudioFy é white-label: o estabelecimento escolhe a cor principal. Uma cor clara
como neon deixa texto branco ilegível, então o contraste é calculado em código.

- `utils/color.ts`:
  - `getReadableTextColor(cor)` escolhe texto claro ou escuro para ficar sobre a
    cor do estabelecimento;
  - `getAccessibleColorOnLight(cor)` escurece a cor da marca quando ela precisa ser
    usada como texto sobre fundo claro.
- Classes utilitárias em `index.css`:
  - `.text-on-primary` usa `--primary-contrast`;
  - `.text-primary-accessible` usa `--primary-accessible`.
- `PublicScope` calcula as variáveis a partir da cor do tenant. Elementos com fundo
  na cor do estabelecimento (botões, data/horário selecionados, selo do serviço)
  usam essas classes em vez de `text-white` fixo.
- O `BrandMark` também calcula o contraste do ícone, inclusive na pré-visualização
  de Configurações.

## 2.1 Logo do estabelecimento

- O campo `logoUrl` aceita uma URL `http(s)` de imagem, uma data URL de imagem ou um
  identificador de logo pré-definido `studiofy:logo:<id>`.
- Em Configurações > Estética & Tema, o ADMIN continua podendo colar uma URL, mas
  também vê uma grade de logos prontos (tesoura, brilho, flor, clínica, joia, folha,
  coroa e sorriso) e um botão para voltar à marca padrão.
- O logo pré-definido é desenhado com a cor principal do estabelecimento e o
  contraste calculado; sem logo, o fallback é o `BrandMark`.
- O favicon dinâmico não usa identificadores de preset: ele usa o favicon neutro da
  plataforma, o logo customizado do tenant ou um monograma com as iniciais.

![Logos pré-definidos em Configurações](./screenshots/configuracoes-logos.png)

![Logos pré-definidos em Configurações no mobile](./screenshots/configuracoes-logos-mobile.png)

## 3. Toque e layout mobile

- Meta de toque: 44px. Os botões `size="sm"` têm 44px de altura, os campos 48px e as
  setas do seletor de datas 44px.
- `AdminLayout` tem barra fixa no topo, menu lateral em gaveta e `pt-20` no
  conteúdo para a barra não cobrir a página.
- O menu mobile contém todas as áreas atuais do painel; Relatórios deve entrar
  quando a tela existir.
- A grade de horários ocupa a largura disponível em três colunas; não aninhar
  novamente em outra grade.
- Ao trocar de rota, o scroll volta ao topo.
- O fluxo público continua com largura máxima de 520px e uma coluna.

## 4. Movimento

O sistema de movimento foi evoluído em 2026-12-20. A referência completa está em
[PLANO_ANIMACOES.md](./PLANO_ANIMACOES.md) e no protótipo
[protótipos/animacoes-studiofy.html](./prototipos/animacoes-studiofy.html). Os tokens
de duração e easing ficam em `frontend/src/index.css`.

- Trocas de tela: fade de 220ms na entrada (`.animate-page`), com o wrapper
  re-montado por `location.pathname`.
- Entradas: `.animate-rise` (fade + subida de 14px) com atraso em sequência para
  listas e cards; `Reveal` para seções longas entrarem ao rolar.
- Modais: fundo com fade (180ms) e painel com fade + leve subida (220ms). A saída
  usa 150ms e passa pelo hook `useAnimatedClose` antes de desmontar.
- Gaveta mobile: deslize de 240ms.
- Botões: `active:scale-[0.98]` com transição de 150ms; `.animate-pop` quando um
  controle aparece ou troca de estado.
- Popovers: `.animate-pop-in`.
- Dados: `AnimatedNumber` para contadores; barras com `.animate-bar-x` e
  `.animate-bar-y`; carregamento com `.animate-shimmer`.
- Confirmação: `.animate-check-pop`, `.motion-ring` e `ConfettiBurst`, uma única vez
  e somente na confirmação.
- Ambiente: `AmbientBackground` lento apenas no hero/login; desligado em telas com
  menos de 720px e em `prefers-reduced-motion`. Nada de loop em controles.
- Ajuda: o conteúdo do FAQ entra ao abrir o `details` e o botão flutuante aparece
  com a mesma entrada curta dos cards; o modal mantém a animação existente.
- Modais de formulário não fecham ao clicar/tocar fora da janela: fecham pelo
  "X", por "Cancelar" ou pelo Esc, evitando perda acidental do que foi digitado.
- `prefers-reduced-motion` desliga animações, transições e atrasos globalmente; os
  componentes em JS também consultam `useReducedMotion`.
- Regra: nada de bounce/loop em controles, scroll hijacking ou animação que atrase a
  ação; celebração é pontual e decorativa.

Tokens iniciais: `--motion-instant` (100ms), `--motion-fast` (150ms),
`--motion-base` (220ms), `--motion-slow` (350ms), `--motion-celebrate` (700ms),
`--ease-out`, `--ease-spring`, `--ease-standard` e `--motion-stagger` (60ms).

## 5. Onde isso está aplicado

- Público: landing com fundo ambiente; serviço, profissional, data/horário e dados
  com entrada escalonada; confirmação com check, anel e confete.
- Painel: dashboard com contadores e cards em sequência; relatórios com contadores,
  barras e reveal; agendamentos com cartões em sequência e transição lista/calendário.
- Equipe, Serviços, Clientes e Configurações: cabeçalhos, formulários e listas com
  entrada em sequência; troca de aba animada em Configurações.
- Ajuda (painel e público): modal existente, FAQ com entrada do conteúdo ao abrir e
  botão flutuante com entrada discreta.
- Console da plataforma: cabeçalho, resumo e contas com entrada, contadores,
  itens de auditoria em sequência e os modais existentes.

## 6. Checklist para novas telas

- [ ] Texto de apoio legível no celular (evitar fonte abaixo de 13px e cinza claro).
- [ ] Ação principal com altura mínima de 44px.
- [ ] Campos com 16px para não dar zoom no iOS.
- [ ] Contraste da cor do tenant validado.
- [ ] Estados de carregando, vazio e erro com texto compreensível.
- [ ] Transição de entrada na página e nos modais; saída animada nos modais.
- [ ] Acessibilidade: `aria-label`, `aria-pressed`, foco visível e Esc para fechar.
- [ ] Teste em 390px de largura sem rolagem horizontal.

## 7. Próximos passos sugeridos

- Aplicar o sistema às telas restantes do painel (Equipe, Serviços, Clientes,
  Configurações) e à console — Fase 3 do plano.
- Revisar com o usuário a intensidade, o confete, o ambiente e a adoção de `motion`
  na branch `feat/motion-ui`.
- Animar a saída dos modais da console da plataforma e do provisionamento.
- Criar componentes de esqueleto compartilhados e revisar estados vazios.
