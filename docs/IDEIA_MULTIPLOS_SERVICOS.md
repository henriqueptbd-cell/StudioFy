# Ideia — múltiplos serviços por agendamento

**Data:** 2026-12-16
**Status:** ideia registrada; nada implementado.

## Pedido

Permitir que uma pessoa escolha mais de um serviço no mesmo agendamento, por
exemplo corte + barba + bigode, ou apenas um deles. A dúvida é se o banco deve
guardar só o valor final ou a lista do que foi feito.

## O que já existe hoje

- O estabelecimento pode cadastrar um **combo como um único serviço** (ex.:
  "Corte + Barba + Bigode") com a duração e o preço totais. Nesse caso o
  agendamento continua tendo um único serviço e já funciona sem mudança de código.
- O que não existe é marcar **vários serviços avulsos** na mesma reserva.

## Opções

### A) Combo como serviço (imediato, sem migration)

Cadastrar "Corte + Barba", "Corte + Barba + Bigode" etc. como serviços próprios.

- **Prós:** funciona hoje, sem alterar banco, agenda ou relatórios.
- **Contras:** exige cadastrar cada combinação; não atende combinações livres.

### B) Seleção múltipla no mesmo agendamento (recomendado se quiser combinações livres)

Guardar as linhas do que foi escolhido, e não apenas o total:

```text
appointment_services
  appointment_id
  service_id
  service_name (snapshot)
  service_price (snapshot)
  service_duration_minutes (snapshot)
```

O total do agendamento é a soma das linhas. Se for necessário, o total também pode
ficar em `appointments`, mas sempre derivado e conferível com as linhas.

Guardar só o valor final é ruim para relatório por serviço, para saber o que foi
feito e para comissão por item. As linhas resolvem isso; o total continua sendo
simples de exibir.

## Impactos da opção B

- **Fluxo público:** selecionar vários serviços, somar a duração total e só então
  mostrar horários que caibam no expediente. A checagem de conflito passa a usar a
  duração total.
- **Preço e duração:** soma dos serviços, salvo se existir regra de desconto de
  combo (decisão de negócio).
- **Edição e criação assistida:** permitir trocar/remover linhas e recalcular os
  totais.
- **Relatórios:** a quebra por serviço precisa somar `appointment_services`; o
  total por profissional continua sendo a soma das linhas concluídas.
- **Comissão futura:** cada linha permite regra por serviço, se for decidido assim.
- **Migration:** criar a tabela e preencher os agendamentos existentes com uma
  linha a partir de `appointments.service_id` e do snapshot já gravado.
- **Compatibilidade:** vale avaliar manter `appointments.service_id` como serviço
  principal ou migrar de vez para as linhas.

## Decisões pendentes

1. Combo cadastrado (opção A) já resolve ou realmente precisa de combinações
   livres (opção B)?
2. Preço de combo pode ter desconto ou é sempre a soma dos avulsos?
3. Pode repetir o mesmo serviço no mesmo agendamento?
4. Cliente escolhe todos os serviços antes de escolher data/horário (necessário
   para calcular a duração total)?
5. Relatório por serviço passa a contar cada linha; a comissão, se existir, será
   por linha ou pelo total do atendimento?

## Recomendação

Começar pela opção A enquanto a base atual amadurece. Se as combinações livres forem
mesmo necessárias, planejar a opção B depois de aplicar a migration de relatórios e
com as regras acima fechadas. Não misturar essa mudança com a Fase 1 de relatórios,
que está pausada aguardando a migration.
