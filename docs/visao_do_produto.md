# Visão do Produto — StudioFy

## 1. Identificação

**Nome do produto:** StudioFy

**Tipo:** Plataforma web de agendamento e gestão para negócios que trabalham com atendimento por horário.

**Público inicial:** Salões de beleza, barbearias e profissionais/estabelecimentos de estética e beleza.

**Visão de longo prazo:** Tornar o StudioFy uma plataforma genérica e escalável para diferentes negócios baseados em agendamento, sem ficar limitado ao segmento de estética.

---

## 2. Visão do Produto

O StudioFy será uma plataforma de agendamento e organização para estabelecimentos que trabalham com atendimento por horário.

O sistema deverá permitir que cada estabelecimento utilize a plataforma com sua própria identidade, configurando nome, logotipo, cores, serviços, profissionais e horários.

O objetivo é oferecer uma experiência extremamente simples para o cliente final, reduzindo ao máximo a quantidade de etapas necessárias para solicitar um atendimento.

Ao mesmo tempo, profissionais e administradores terão uma área autenticada com recursos adequados às suas responsabilidades, permitindo organizar a agenda, gerenciar solicitações, profissionais, serviços e clientes.

O StudioFy deverá ser desenvolvido desde o início considerando a possibilidade de atender múltiplos estabelecimentos, evitando uma arquitetura dependente de uma única empresa.

---

## 3. Problema

Pequenos salões, barbearias e profissionais de atendimento frequentemente organizam seus horários por meio de WhatsApp, mensagens, agendas manuais ou ferramentas que exigem processos complexos.

Isso pode gerar:

- conflitos de horários;
- dificuldade para visualizar a agenda;
- perda de solicitações;
- demora na confirmação;
- dificuldade para organizar diferentes profissionais;
- informações espalhadas em conversas;
- desistência de clientes quando o processo de agendamento é burocrático.

O StudioFy busca centralizar a organização da agenda sem criar uma experiência complicada para o cliente.

---

## 4. Princípios do Produto

### 4.1 Simplicidade para o cliente

O cliente não deverá precisar criar uma conta para solicitar um agendamento.

A experiência deve ser próxima à de serviços digitais simples de pedido:

```text
Acessar o estabelecimento
        ↓
Visualizar serviços
        ↓
Escolher serviço
        ↓
Escolher horário disponível
        ↓
Informar nome e telefone
        ↓
Solicitar agendamento
```

Quanto menor o atrito, melhor.

### 4.2 Personalização por estabelecimento

O StudioFy não deverá impor uma identidade visual única.

Cada estabelecimento poderá configurar sua própria apresentação, incluindo inicialmente:

- nome;
- logotipo;
- cores;
- serviços;
- profissionais;
- horários de atendimento.

O cliente deverá ter a sensação de estar acessando diretamente o estabelecimento, enquanto o StudioFy funciona como a plataforma tecnológica por trás.

### 4.3 Escalabilidade

O sistema deverá ser projetado como uma plataforma multi-estabelecimento.

Conceitualmente:

```text
StudioFy
│
├── Estabelecimento A
│   ├── Profissionais
│   ├── Serviços
│   ├── Clientes
│   └── Agendamentos
│
├── Estabelecimento B
│   ├── Profissionais
│   ├── Serviços
│   ├── Clientes
│   └── Agendamentos
│
└── Estabelecimento C
    ├── Profissionais
    ├── Serviços
    ├── Clientes
    └── Agendamentos
```

### 4.4 Minimização de dados

O sistema deverá solicitar e armazenar somente os dados necessários para o funcionamento do serviço.

Inicialmente, o cliente deverá informar:

- nome;
- telefone.

Não haverá cadastro obrigatório de cliente, senha ou email no MVP.

---

## 5. Perfis de Usuário

### 5.1 Cliente

O cliente terá uma experiência pública e simplificada.

Poderá:

- visualizar os serviços disponíveis;
- visualizar horários disponíveis;
- solicitar um agendamento;
- informar nome e telefone;
- consultar informações relacionadas ao próprio agendamento por mecanismos que forem definidos posteriormente;
- utilizar links para comunicação via WhatsApp.

Consulta pública do próprio agendamento e reagendamento não fazem parte do escopo
inicial. Serão avaliados no backlog pós-MVP.

O cliente não terá acesso à agenda completa do estabelecimento nem aos dados de outros clientes.

### 5.2 Profissional

A profissional terá uma área autenticada própria.

Poderá, conforme suas permissões:

- visualizar somente os agendamentos atribuídos a ele, em lista ou calendário;
- confirmar os próprios agendamentos;
- recusar os próprios agendamentos;
- cancelar os próprios agendamentos;
- concluir os próprios atendimentos;
- visualizar informações necessárias das clientes;
- utilizar o WhatsApp para comunicação;
- visualizar os horários gerais de atendimento do estabelecimento.
- registrar rapidamente uma cliente e criar, em seu nome, um agendamento no horário
  disponível; o agendamento assistido já fica confirmado e é associado à profissional.

Pedidos públicos chegam sem profissional e ficam para o `ADMIN` distribuir. O
`PROFESSIONAL` não vê nem altera agendamentos de outra pessoa.

### 5.3 Administrador

O administrador terá uma visão mais ampla do estabelecimento.

Poderá:

- visualizar a agenda geral;
- ser atribuído como profissional quando estiver ativo;
- cadastrar profissionais;
- editar profissionais;
- ativar ou desativar profissionais;
- cadastrar serviços;
- editar serviços;
- ativar ou desativar serviços;
- configurar horários;
- gerenciar informações do estabelecimento;
- configurar identidade visual;
- acompanhar os agendamentos;
- visualizar clientes vinculados ao estabelecimento.
- criar agendamentos em nome de clientes, selecionando um cliente existente ou
  cadastrando-o rapidamente; pode atribuir uma profissional ativa do estabelecimento.

O administrador poderá ser, por exemplo, a proprietária do salão.

### 5.4 Proprietário da plataforma (Console da Plataforma — primeira versão)

A primeira versão da console está implementada, separada do painel ADMIN dos salões.
A identidade fica em tabela própria e não há cadastro público; o proprietário e
eventuais administradores são provisionados por comando operacional protegido, não
por convite ou autoatendimento na interface.

A console permite:

- listar e pesquisar salões cadastrados;
- consultar estatísticas agregadas para orientar decisões e futuras implementações,
  sem expor nome, telefone ou agendamentos individuais de clientes; contagens de 1 a 4
  são suprimidas para reduzir a identificação de grupos pequenos;
- pausar ou reativar um salão; a pausa impede novos logins e agendamentos públicos,
  preservando os agendamentos e o histórico existentes;
- editar somente nome, telefone, logo (URL ou logo pré-definido) e cor principal, com motivo e registro da alteração;
- arquivar e restaurar salões sem apagar os dados, escolhendo explicitamente o estado de retorno.

O arquivamento é reversível e não inicia exclusão automática. A pausa bloqueia novos
logins, sessões existentes e operações públicas, preservando dados e agendamentos.
JWT e segredo da plataforma são distintos dos usados pelos salões; a sessão expira
em 15 minutos. MFA e hardening do armazenamento de token ainda são pendências antes
de ampliar o acesso em produção. Exclusão permanente continua fora da interface e
somente poderá ser avaliada como ação manual futura, com salvaguardas próprias.

---

## 6. Agendamento

O fluxo principal será baseado em uma solicitação de agendamento.

### Fluxo

```text
Cliente
   ↓
Escolhe serviço
   ↓
Escolhe horário
   ↓
Informa nome + telefone
   ↓
Solicita agendamento
   ↓
Status: PENDENTE
   ↓
Profissional/Admin analisa
   ├── CONFIRMA
   └── RECUSA
```

Após a confirmação:

```text
CONFIRMADO
    ↓
Comunicação via WhatsApp
```

### Janela pública da agenda

A abertura pública começa, por padrão, até hoje local +30 dias. ADMIN e PROFESSIONAL
podem ajustar a data inclusiva em Configurações > Agenda, entre hoje no timezone do
estabelecimento e hoje +90 dias. O seletor público navega em grupos de oito datas, sem
exibir ou aceitar datas após o limite. O backend valida tanto a consulta de horários
quanto a criação; esconder uma data na interface não substitui essa validação.

O agendamento assistido feito pela equipe pode ocorrer além da janela pública, inclusive
para seis meses ou mais; nesta versão não há horizonte máximo adicional para esse fluxo.
Ainda deve respeitar antecedência mínima de duas horas, expediente e ausência de conflito.
Reduzir a janela não cancela nem altera agendamentos existentes.

### Agendamento assistido pela equipe

ADMIN e PROFESSIONAL também podem registrar um agendamento em nome de uma cliente que
prefere contato direto com o estabelecimento. A equipe seleciona um cadastro existente
para preservar o vínculo do histórico ou informa nome e telefone para cadastro rápido;
serviço e horário são escolhidos no fluxo interno. O novo agendamento nasce
`CONFIRMADO`, respeita o expediente e não pode sobrepor outro horário pendente ou
confirmado. Um profissional que cria o agendamento fica associado a ele; o administrador
pode selecionar uma profissional ativa ou deixar a atribuição em aberto.

### Status previstos

- `PENDENTE`
- `CONFIRMADO`
- `RECUSADO`
- `CANCELADO`
- `CONCLUIDO`

As transições entre estados deverão ser controladas pelas regras de negócio e não apenas pela interface.

---

## 7. Escolha do Profissional

Decisão revista em 2026-12-16: o cliente escolhe o profissional durante o agendamento
público, entre os usuários ativos `ADMIN` e `PROFESSIONAL` do estabelecimento. A
escolha acontece depois do serviço e antes do horário; o pedido já nasce atribuído.

Cada profissional tem a própria agenda para conflito e disponibilidade. Profissionais
diferentes podem atender no mesmo horário. O mesmo profissional não pode ter dois
atendimentos sobrepostos. Pedidos sem profissional (por exemplo, no agendamento
assistido sem atribuição) continuam bloqueando qualquer sobreposição e ficam para o
`ADMIN` distribuir.

O catálogo de serviços continua sendo da loja: qualquer profissional ativo pode
atender qualquer serviço ativo. O horário de funcionamento também continua sendo o
geral do estabelecimento; ainda não há horário de trabalho individual por profissional.

O telefone/WhatsApp é obrigatório no cadastro de todo membro da equipe. O admin
criado no provisionamento recebe o telefone da loja como telefone inicial, e os
usuários existentes são preenchidos com o telefone da loja na migration. O contato
público do agendamento usa o telefone do profissional selecionado; se nenhum
profissional foi selecionado, usa o primeiro `ADMIN` ativo (o principal da loja),
com fallback para o telefone do estabelecimento. O botão de ajuda público e a
confirmação do agendamento usam esse contato. O envio pelo WhatsApp continua sendo
manual pelo cliente por meio de um link; o StudioFy ainda não envia mensagens
automaticamente.

---

## 8. Serviços

Os serviços não serão definidos diretamente no código da aplicação.

Cada estabelecimento poderá cadastrar seus próprios serviços.

Um serviço deverá possuir inicialmente informações como:

- nome;
- descrição, se necessária;
- duração;
- preço, se aplicável;
- situação ativo/inativo.

Exemplos:

```text
Manicure
Pedicure
Design de sobrancelhas
Corte masculino
Barba
Alongamento de unhas
Limpeza de pele
```

O sistema não deverá depender de uma lista fixa de procedimentos.

Novos tipos de serviço deverão poder ser cadastrados pelo administrador sem necessidade de alteração no código.

A estrutura final dos serviços ainda poderá evoluir conforme o domínio seja melhor compreendido.

---

## 9. WhatsApp

O WhatsApp será utilizado como canal de comunicação, mas não haverá integração direta com a API do WhatsApp no MVP.

O sistema deverá gerar links utilizando mecanismos como `wa.me`, com mensagens previamente montadas.

Exemplo conceitual:

```text
[Enviar confirmação pelo WhatsApp]
```

Ao clicar no celular:

```text
StudioFy
   ↓
gera mensagem
   ↓
abre WhatsApp
   ↓
profissional envia a mensagem
```

O sistema será responsável por preparar a comunicação, mas o envio continuará sendo realizado manualmente pelo usuário.

Essa decisão reduz custos e complexidade na primeira versão.

---

## 10. Dados e Banco de Dados

O projeto utilizará:

- PostgreSQL;
- Neon Database.

O banco será responsável pelos dados de negócio da aplicação.

Cada tenant terá um fuso horário IANA, inicialmente `America/Sao_Paulo`. Os
agendamentos serão armazenados em UTC no PostgreSQL e exibidos no horário local do
estabelecimento.

A autenticação será necessária para profissionais e administradores, enquanto o cliente final não terá autenticação obrigatória no MVP.

A modelagem considera o estabelecimento como entidade central, com isolamento dos dados
entre estabelecimentos. As regras de timezone IANA, slots de 30 minutos, antecedência
mínima, janela pública inclusiva, bloqueio de solicitações pendentes e prevenção de
conflitos concorrentes estão definidas no roadmap e implementadas na API. O deploy da
migration `0004_public_booking_until.sql` no banco real ainda deve ser feito pelo
responsável pelo ambiente, conforme o guia manual.

---

## 11. Arquitetura Inicial

Stack planejada:

### Frontend

- React;
- TypeScript;
- aplicação mobile-first.

### Backend

- Node.js;
- TypeScript;
- Express;
- API REST.

### Banco

- PostgreSQL;
- Neon Database.

### Comunicação

- WhatsApp por links gerados pela aplicação.

A escolha de tecnologias ainda poderá ser refinada durante a fase de arquitetura técnica, mas React + TypeScript e Node.js + TypeScript são a direção atual do projeto.

---

## 12. Segurança

O sistema deverá diferenciar claramente:

- autenticação;
- autorização;
- dados públicos;
- dados privados do estabelecimento.

O cliente deverá acessar somente informações públicas necessárias para realizar um agendamento.

Profissionais deverão acessar apenas os recursos permitidos para sua função.

Administradores terão permissões ampliadas dentro do estabelecimento.

A segurança deverá ser aplicada no backend e no banco, não somente escondendo informações na interface.

---

## 13. Privacidade e LGPD

O StudioFy deverá seguir o princípio de minimização de dados.

No MVP, não serão coletadas informações desnecessárias do cliente.

Dados inicialmente previstos:

```text
Nome
Telefone
```

O projeto deverá posteriormente definir:

- finalidade do tratamento;
- política de privacidade;
- período de retenção;
- mecanismos de alteração/exclusão;
- controle de acesso;
- proteção dos dados;
- tratamento de logs.

Informações sensíveis, especialmente dados de saúde, não fazem parte do escopo inicial.

---

## 14. Experiência Mobile

Embora o StudioFy seja uma aplicação web, o projeto será desenvolvido com abordagem **mobile-first**.

O principal cenário esperado é:

```text
Cliente recebe/acessa o link
        ↓
Celular
        ↓
Escolhe serviço
        ↓
Escolhe horário
        ↓
Informa dados
        ↓
Solicita
```

A interface deverá priorizar:

- poucos passos;
- botões grandes;
- leitura fácil;
- carregamento rápido;
- navegação simples;
- boa experiência em telas pequenas.

A interface para profissionais e administradores também deverá funcionar em dispositivos móveis, sem impedir o uso em computadores.

---

## 15. MVP

A primeira versão deverá se concentrar no problema principal: **organização e solicitação de agendamentos**.

### Incluído no MVP

- estabelecimento;
- personalização básica;
- profissionais;
- serviços;
- horários de atendimento;
- clientes sem cadastro;
- solicitação de agendamento;
- status de agendamento;
- confirmação/recusa;
- agenda própria do profissional (lista e calendário) e agenda geral do ADMIN;
- visão administrativa;
- geração de links para WhatsApp;
- autenticação de profissionais/administradores;
- PostgreSQL;
- interface mobile-first.

### Fora do MVP inicialmente

- integração oficial com WhatsApp;
- pagamentos;
- programa de fidelidade;
- estoque;
- financeiro;
- campanhas de marketing;
- chatbot;
- inteligência artificial;
- aplicativo nativo;
- funcionalidades complexas de CRM.

Essas funcionalidades poderão ser avaliadas posteriormente conforme o produto seja validado.

---

## 16. Direção de Evolução

O StudioFy deverá começar resolvendo um problema específico:

> **Organizar e simplificar o agendamento de negócios que trabalham com horários.**

Depois da validação, poderá evoluir para recursos como:

- lembretes;
- histórico de atendimentos;
- regras de cancelamento;
- relatórios;
- gestão de clientes;
- diferentes tipos de agenda;
- recorrência;
- pagamentos;
- fidelização;
- métricas do estabelecimento;
- integrações;
- outras ferramentas de gestão.

A evolução deverá ser guiada pelas necessidades reais dos estabelecimentos e não apenas pela quantidade de funcionalidades.

---

## 17. Decisões Atuais

| Item                                | Decisão                               |
| ----------------------------------- | ------------------------------------- |
| Nome                                | **StudioFy**                          |
| Modelo                              | Plataforma escalável                  |
| Público inicial                     | Salões, barbearias e estética         |
| Cliente                             | Sem cadastro obrigatório              |
| Dados do cliente                    | Nome + telefone inicialmente          |
| Profissional                        | Possui acesso autenticado             |
| Administrador                       | Possui acesso administrativo          |
| Profissional escolhida pelo cliente | Não                                   |
| Serviços                            | Cadastrados pelo estabelecimento      |
| Personalização                      | Nome, logo, cores e configurações     |
| Banco                               | PostgreSQL                            |
| Provider                            | Neon Database                         |
| Frontend                            | React + TypeScript                    |
| Backend                             | Node.js + TypeScript                  |
| API                                 | REST                                  |
| WhatsApp                            | Links `wa.me`                         |
| WhatsApp API                        | Fora do MVP                           |
| Mobile                              | Mobile-first                          |
| Multi-estabelecimento               | Princípio arquitetural desde o início |
| Firebase                            | Fora da arquitetura atual             |
| Cliente autenticado                 | Fora do MVP                           |

---

## 18. Princípio Central

O StudioFy deverá seguir uma ideia simples:

> **O cliente deve conseguir agendar com o mínimo de atrito, enquanto o estabelecimento ganha organização e controle sobre sua agenda.**

A tecnologia deve trabalhar para tornar esse processo simples, seguro e escalável.
