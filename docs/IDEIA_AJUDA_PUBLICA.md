# Ideia — ajuda e contato na página pública de agendamento

**Data:** 2026-12-16
**Status:** implementada na branch `feat/agenda-por-profissional` em 2026-12-16.

> **Atualização 2026-12-16:** a ajuda pública foi implementada com FAQ e link de
> WhatsApp. O contato é o profissional escolhido no agendamento; se nenhum foi
> escolhido, é o primeiro `ADMIN` ativo (principal da loja), com fallback para o
> telefone do estabelecimento. O envio automático de WhatsApp não faz parte desta
> etapa.

## Pedido

Na página de agendamento do cliente, adicionar um botão de ajuda parecido com o do
painel do profissional, com perguntas frequentes e uma forma de falar com o
estabelecimento. A dúvida é para quem direcionar: WhatsApp do admin, do profissional
ou deixar o cliente escolher, inclusive quando há mais de um admin.

## Como funciona hoje

- **Serviços são da loja**, não do profissional: `services` tem `tenant_id`, não
  `professional_id`. Só o `ADMIN` cadastra/edita; profissionais veem o mesmo catálogo.
  Qualquer profissional ativo pode ser atribuído a qualquer serviço ativo. Preço e
  duração são do serviço, iguais para todos.
- O cliente público **não escolhe profissional**. O pedido nasce sem profissional e o
  `ADMIN` distribui depois. Não existe vínculo "cliente do profissional": o cliente é
  da loja.
- A página pública já mostra o telefone da loja (`tenants.phone`), mas não tem botão
  de ajuda.
- A API pública não devolve a lista de profissionais nem contatos individuais.

## Opções

### A) Ajuda pública com o contato da loja (recomendado para começar)

Botão flutuante "Ajuda" nas etapas públicas, com perguntas por etapa (serviço,
horário, dados, confirmação) e, como última opção, "Falar com a loja" abrindo o
WhatsApp do telefone do estabelecimento com uma mensagem pronta.

- **Prós:** usa o telefone que já é público; não expõe número pessoal de ninguém; sem
  backend novo; não muda o fluxo de agendamento.
- **Contras:** não fala direto com um profissional específico; o dono/atendente
  responde pelo WhatsApp da loja.

### B) O cliente escolhe um contato da equipe

Uma lista pública de contatos (ADMIN e/ou PROFESSIONAL), com um "contato principal"
configurável. Se houver dois admins, o cliente escolhe ou cai no contato principal.

- Exige uma novo campo/configuração de "contato público" por usuário (opt-in) e um
  endpoint público para devolver nome + WhatsApp; não expor telefone pessoal sem
  consentimento.
- Se o cliente é atendido por um profissional específico, ainda não existe essa
  relação no agendamento público. A lista seria de contatos gerais, não "do meu
  profissional".

### C) Cliente escolhe o profissional no agendamento

Mudaria a regra do fluxo (hoje a distribuição é interna), exigiria disponibilidade por
profissional e criaria o vínculo cliente-profissional. É uma mudança de produto bem
maior.

## Decisões pendentes

1. Falar com a loja (telefone já público) ou escolher um contato da equipe?
2. Quem pode ser contato público: apenas ADMIN, apenas PROFESSIONAL ou ambos?
3. Com dois admins, o cliente escolhe ou existe um contato principal?
4. O contato aparece em todas as etapas ou só quando o cliente pede ajuda?
5. Faz sentido o contato ser o admin mesmo quando o atendimento é de um profissional?

## Recomendação

Começar pela opção A, que já resolve a falta de ajuda sem expor números pessoais.
Depois, se o cliente realmente precisar escolher uma pessoa, implementar a opção B
com consentimento explícito de cada contato.
