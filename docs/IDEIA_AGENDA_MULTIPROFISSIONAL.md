# Agenda com vários profissionais — problema e opções

**Data:** 2026-12-16
**Status:** implementada na branch `feat/agenda-por-profissional` em 2026-12-16:
agenda/conflito, etapa pública, telefone obrigatório e contato público. O envio
automático de mensagens e o horário individual por profissional seguem pendentes.

> **Atualização 2026-12-16:** o fluxo público agora tem a etapa "Profissional" e o
> conflito de horário é por profissional. O cliente fala com o profissional escolhido
> pelo link de WhatsApp da ajuda pública e da confirmação; sem escolha, o contato é o
> principal da loja. O texto abaixo é o registro histórico da análise que originou a
> decisão.

## Situação atual

- O cliente público **não escolhe profissional**. O pedido nasce sem profissional e
  o `ADMIN` distribui depois.
- O botão de WhatsApp do fluxo público abre uma conversa com o **telefone da loja**
  (`tenants.phone`). O sistema **não envia mensagem automaticamente**; o cliente clica
  e envia. Não existe escolha aleatória de profissional.
- O `PROFESSIONAL` vê só os próprios agendamentos; pedidos sem profissional só
  aparecem para o `ADMIN`.
- O conflito de horário é **por loja**: o trigger do banco e as consultas de
  disponibilidade procuram qualquer agendamento `PENDENTE`/`CONFIRMADO` do tenant
  com sobreposição, independentemente do profissional.
- Os serviços são da loja e não têm vínculo com um profissional específico.
  Qualquer profissional ativo pode atender qualquer serviço ativo.
- A tabela `users` não tem telefone; só nome, e-mail e papel.

## Consequência principal

Com dois profissionais, o sistema ainda funciona como **uma única cadeira**: não é
possível ter dois atendimentos simultâneos no mesmo estabelecimento. Além disso, não
há como a mensagem ir para um profissional específico, porque o cliente não escolhe
profissional e o sistema não guarda o telefone dele. "Cliente do profissional" também
não existe no modelo: o cliente é da loja.

## Opções

### A) Continuar com balcão único (loja recebe e distribui)

O WhatsApp continua indo para o número da loja; o `ADMIN` recebe, conversa e atribui.
Para dois profissionais atenderem em paralelo, ainda é necessário mudar o conflito
para ser por profissional. A escolha do profissional continua interna.

### B) Cliente escolhe o profissional no agendamento

Adicionar uma etapa "Profissional" no fluxo público (depois do serviço). A partir daí:

- verificar disponibilidade só na agenda do profissional escolhido;
- permitir horários sobrepostos para profissionais diferentes;
- salvar o `professionalId` escolhido no pedido público;
- o WhatsApp pode ir para a loja ou para o profissional escolhido, se ele tiver um
  número público cadastrado/consentido.

### C) Distribuição automática pelo sistema

O cliente continua sem escolher; o sistema escolhe um profissional disponível para
aquele horário. Também exige conflito por profissional e uma regra de distribuição
(ordem, rodízio, especialidade etc.).

## O que precisaria mudar para B ou C

1. Trigger e consultas de conflito considerando o profissional (migration).
2. Consulta de horários disponíveis por profissional.
3. Fluxo público com etapa de profissional (B) ou lógica de distribuição (C).
4. Opcional: serviços por profissional, se nem todos atenderem tudo.
5. Opcional: telefone do profissional + permissão de contato público, para a mensagem
   ir direto a ele.
6. Notificação automática de WhatsApp exigiria API oficial; hoje o envio é manual via
   link `wa.me`.

## Decisões pendentes

1. A loja precisa que dois profissionais atendam em horários simultâneos?
2. Se sim: o cliente escolhe o profissional (B) ou o sistema distribui (C)?
3. A mensagem/ajuda vai para o número da loja ou para o profissional escolhido?
4. Se for para o profissional, quem autoriza esse número a ficar público?
5. Os serviços são os mesmos para todos ou cada profissional tem um catálogo próprio?

## Recomendação

Antes de adicionar escolha de profissional, resolver o conflito por profissional,
porque sem isso o sistema continuará limitado a um atendimento por horário. Para
curto prazo, deixar explícito no botão que o WhatsApp é da loja ("Falar com a loja")
já evita a confusão; a mudança de agenda por profissional deve ser uma entrega
própria, com migration e testes de concorrência.
