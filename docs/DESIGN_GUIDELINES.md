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

- Trocas de tela: fade de 220ms na entrada (`.animate-page`), com o wrapper
  re-montado por `location.pathname`.
- Modais: fundo com fade (180ms) e painel com fade + leve subida (220ms). A saída
  usa 150ms e passa pelo hook `useAnimatedClose` antes de desmontar.
- Gaveta mobile: deslize de 240ms.
- Botões: `active:scale-[0.98]` com transição de 150ms; feedback tátil discreto.
- Popovers: `.animate-pop-in`.
- Modais de formulário não fecham ao clicar/tocar fora da janela: fecham pelo
  "X", por "Cancelar" ou pelo Esc, evitando perda acidental do que foi digitado.
- `prefers-reduced-motion` desliga animações e transições globalmente.
- Regra: nada de bounce, loop ou animação que atrase a ação do usuário.

## 5. Onde isso está aplicado

- Público: landing, seleção de serviço, data/horário, dados, confirmação, passo a
  passo e cabeçalho.
- Painel: layout mobile, dashboard com números reais, agendamentos, serviços,
  equipe, clientes, configurações e os dois modais de agendamento.
- Console da plataforma: tipografia e contraste herdados; modal com animação de
  entrada.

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

- Animar a saída dos modais da console da plataforma e do provisionamento.
- Criar componentes de esqueleto de carregamento compartilhados.
- Revisar estados vazios com ilustrações simples e texto orientado à ação.
- Aplicar o mesmo padrão visual às telas de Relatórios quando forem criadas.
