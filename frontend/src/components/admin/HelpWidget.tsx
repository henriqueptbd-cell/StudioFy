import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Mail,
  MessageCircle,
  MessageCircleQuestion,
  X,
} from 'lucide-react';

interface HelpTopic {
  question: string;
  answer: string;
}

interface PageHelp {
  label: string;
  faqs: HelpTopic[];
}

const SUPPORT_WHATSAPP_NUMBER = '5512991831380';
const SUPPORT_PHONE_DISPLAY = '(12) 99183-1380';
const SUPPORT_EMAIL = 'henriqueptbd@gmail.com';

const GENERAL_FAQS: HelpTopic[] = [
  {
    question: 'Minha sessão expirou. O que faço?',
    answer: 'Entre novamente com seu e-mail e senha. Por segurança, a sessão tem um tempo máximo de validade.',
  },
  {
    question: 'Por que não consigo editar algo?',
    answer:
      'Algumas ações são exclusivas do ADMIN, como cadastrar serviços, membros e configurações. O PROFESSIONAL só edita os próprios agendamentos. Também só é possível editar agendamentos PENDENTES ou CONFIRMADOS; os demais ficam como histórico.',
  },
  {
    question: 'A tela não atualizou. O que faço?',
    answer: 'Recarregue a página. Se o problema continuar, fale com o suporte informando a página e o que estava tentando fazer.',
  },
];

const PAGE_HELP: Record<string, PageHelp> = {
  '/admin/dashboard': {
    label: 'Dashboard',
    faqs: [
      {
        question: 'Como copiar o link da minha loja?',
        answer:
          'No topo do dashboard, toque em "Copiar convite". O texto copiado já leva o nome da loja e o link público para enviar aos clientes.',
      },
      {
        question: 'O que significam os números dos cartões?',
        answer:
          'Hoje mostra os agendamentos do dia; Pendentes são os que aguardam confirmação; Clientes são os contatos cadastrados; Serviços são os ativos para agendamento.',
      },
      {
        question: 'Onde vejo o link público da minha loja?',
        answer: 'Ele aparece no topo do dashboard, logo abaixo do nome da loja.',
      },
    ],
  },
  '/admin/agendamentos': {
    label: 'Agendamentos',
    faqs: [
      {
        question: 'Como confirmar, recusar, concluir ou cancelar?',
        answer:
          'Use os botões de cada cartão. Um pedido PENDENTE pode ser confirmado, recusado ou cancelado; um CONFIRMADO pode ser concluído ou cancelado.',
      },
      {
        question: 'Como atribuir um profissional a um agendamento?',
        answer:
          'Se o agendamento ainda estiver PENDENTE ou CONFIRMADO e sem profissional, o ADMIN pode escolher a pessoa no seletor "Atribuir" do próprio cartão.',
      },
      {
        question: 'Como funciona a escolha de profissional pelo cliente?',
        answer:
          'No link público, depois de escolher o serviço, o cliente escolhe entre os usuários ativos ADMIN e PROFESSIONAL. O pedido já chega atribuído e aparece na agenda do profissional; o ADMIN continua vendo todos.',
      },
      {
        question: 'Por que vejo só alguns agendamentos?',
        answer:
          'Se você entra como PROFESSIONAL, a agenda mostra apenas os atendimentos atribuídos a você. O ADMIN vê todos. Pedidos sem profissional precisam ser atribuídos pelo ADMIN.',
      },
      {
        question: 'Como ver a agenda em calendário?',
        answer:
          'Na tela Agendamentos, toque em "Calendário" para ver o mês. Toque em um dia para abrir os atendimentos daquele dia; o botão "Hoje" volta para o mês atual.',
      },
      {
        question: 'Como mudar serviço, data, horário ou profissional?',
        answer:
          'Toque em "Editar" no cartão de um agendamento PENDENTE ou CONFIRMADO. Agendamentos finalizados ficam como histórico.',
      },
      {
        question: 'Por que um horário não aparece para os clientes?',
        answer:
          'Cada profissional tem a própria agenda: o horário fica bloqueado quando há pedido PENDENTE ou CONFIRMADO na agenda dele ou sem profissional. Também é preciso respeitar o expediente, a duração do serviço e a antecedência mínima de 2 horas.',
      },
    ],
  },
  '/admin/servicos': {
    label: 'Serviços',
    faqs: [
      {
        question: 'Quem pode cadastrar ou editar serviços?',
        answer: 'Somente usuários com a função ADMIN. O PROFESSIONAL pode consultar os serviços, mas não alterá-los.',
      },
      {
        question: 'Como mudar o preço ou a duração de um serviço?',
        answer:
          'Toque em "Editar" no serviço. A mudança vale para os próximos agendamentos; os atendimentos já realizados não são recalculados.',
      },
      {
        question: 'Desativar um serviço apaga o histórico?',
        answer: 'Não. O serviço desativado deixa de aparecer para novos agendamentos, mas os agendamentos antigos continuam preservados.',
      },
    ],
  },
  '/admin/equipe': {
    label: 'Equipe',
    faqs: [
      {
        question: 'Como cadastrar um profissional?',
        answer:
          'O ADMIN preenche nome, e-mail, telefone/WhatsApp, senha inicial e papel. A pessoa usa esse e-mail e senha para entrar no painel; o telefone é usado no contato público.',
      },
      {
        question: 'Quem é o contato público da loja?',
        answer:
          'É o telefone do primeiro ADMIN ativo (o principal), com fallback para o telefone da loja. Quando o cliente escolhe um profissional no agendamento, o contato público passa a ser o telefone desse profissional.',
      },
      {
        question: 'Como desativar ou reativar alguém?',
        answer:
          'Toque em "Editar" no membro e altere o status. A própria pessoa logada não consegue se desativar.',
      },
      {
        question: 'Por que a pessoa não aparece para atribuição?',
        answer:
          'Ela precisa estar ativa e no mesmo estabelecimento. ADMIN e PROFESSIONAL ativos podem ser escolhidos como profissional.',
      },
    ],
  },
  '/admin/clientes': {
    label: 'Clientes',
    faqs: [
      {
        question: 'De onde vêm os clientes da lista?',
        answer:
          'Eles são cadastrados automaticamente quando fazem um agendamento pelo link público ou quando são cadastrados no agendamento assistido.',
      },
      {
        question: 'Como encontrar um cliente?',
        answer: 'Use a busca por nome ou telefone e toque em "Buscar".',
      },
    ],
  },
  '/admin/relatorios': {
    label: 'Relatórios',
    faqs: [
      {
        question: 'O que entra nas horas e no valor produzido?',
        answer:
          'Somente atendimentos com status CONCLUIDO. As horas usam a duração prevista do serviço e o valor usa o preço do serviço no momento do agendamento.',
      },
      {
        question: 'Por que aparece "Sem profissional"?',
        answer:
          'São atendimentos concluídos que não tinham profissional atribuído. Eles entram no total, mas não somam no nome de nenhuma pessoa. Atribua o profissional antes de concluir.',
      },
      {
        question: 'Por que um administrador aparece como profissional?',
        answer:
          'Qualquer ADMIN ou PROFESSIONAL ativo pode atender. Administradores que atendem aparecem no relatório; administradores ativos sem atendimentos aparecem com zero.',
      },
      {
        question: 'O valor produzido é o que eu recebi?',
        answer:
          'Não. É a soma dos preços dos serviços concluídos. O StudioFy ainda não registra pagamentos.',
      },
      {
        question: 'Qual é o período do relatório?',
        answer:
          'Você escolhe entre últimos 7 dias, últimos 30 dias, mês atual ou datas personalizadas. Os dias seguem o fuso horário do estabelecimento.',
      },
    ],
  },
  '/admin/configuracoes': {
    label: 'Configurações',
    faqs: [
      {
        question: 'Como alterar os horários de funcionamento?',
        answer:
          'No ADMIN, abra a aba Horários, ajuste os dias e toque em salvar. Sem essa configuração, a agenda pública não oferece horários.',
      },
      {
        question: 'Até quando os clientes podem agendar?',
        answer:
          'O ADMIN define a data-limite na aba de abertura da agenda. O padrão é 30 dias e o máximo público é 90 dias. Agendamentos assistidos podem passar disso.',
      },
      {
        question: 'Como mudar nome, telefone, logo e cor?',
        answer:
          'Use a aba de perfil/identidade visual. Essas alterações são exclusivas do ADMIN e não apagam agendamentos.',
      },
    ],
  },
};

function faqDetails(topic: HelpTopic, index: number) {
  return (
    <details
      key={`${topic.question}-${index}`}
      className="group rounded-2xl border border-zinc-200 bg-white"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 [&::-webkit-details-marker]:hidden">
        <span>{topic.question}</span>
        <ChevronDown className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-180" />
      </summary>
      <p className="px-4 pb-4 text-sm leading-relaxed text-zinc-600">{topic.answer}</p>
    </details>
  );
}

export const HelpWidget: React.FC = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const pageHelp = PAGE_HELP[location.pathname] ?? { label: 'Painel', faqs: [] };

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const helpMessage = `Olá! Estou no StudioFy (${pageHelp.label}) e preciso de ajuda.`;
  const whatsappUrl = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(helpMessage)}`;
  const emailUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    `Ajuda no StudioFy - ${pageHelp.label}`,
  )}&body=${encodeURIComponent(`${helpMessage}\n\nDetalhes:\n`)}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ajuda"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="admin-help-panel"
        className="animate-rise fixed bottom-5 right-4 z-30 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-zinc-900 p-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/20 transition hover:bg-zinc-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 sm:px-4"
        style={{ animationDelay: '160ms' }}
      >
        <MessageCircleQuestion className="size-5" />
        <span className="hidden sm:inline">Ajuda</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="animate-overlay-in absolute inset-0 bg-zinc-950/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <section
            id="admin-help-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-help-title"
            tabIndex={-1}
            className="animate-dialog-in relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
                  <MessageCircleQuestion className="size-5" />
                </span>
                <div>
                  <h2 id="admin-help-title" className="text-lg font-bold text-zinc-950">
                    Ajuda — {pageHelp.label}
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-600">
                    Toque em uma pergunta para ver a resposta.
                  </p>
                </div>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setOpen(false)}
                aria-label="Fechar ajuda"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 active:scale-95"
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {pageHelp.faqs.length > 0 && (
                <section>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    Nesta página
                  </h3>
                  <div className="space-y-2">{pageHelp.faqs.map(faqDetails)}</div>
                </section>
              )}

              <section className={pageHelp.faqs.length > 0 ? 'mt-5' : ''}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Dúvidas gerais
                </h3>
                <div className="space-y-2">{GENERAL_FAQS.map(faqDetails)}</div>
              </section>

              <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-zinc-700 transition hover:text-zinc-900 [&::-webkit-details-marker]:hidden">
                    Ainda precisa de ajuda?
                    <ChevronDown className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    Tente as respostas acima primeiro. Se não resolveu, fale direto com o
                    suporte e conte a página e o que você estava tentando fazer.
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-12 items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.99]"
                    >
                      <MessageCircle className="size-5 shrink-0" />
                      <span className="min-w-0">
                        <span className="block">WhatsApp</span>
                        <span className="block text-xs font-medium text-emerald-700">
                          {SUPPORT_PHONE_DISPLAY}
                        </span>
                      </span>
                    </a>
                    <a
                      href={emailUrl}
                      className="flex min-h-12 items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 active:scale-[0.99]"
                    >
                      <Mail className="size-5 shrink-0" />
                      <span className="min-w-0">
                        <span className="block">E-mail</span>
                        <span className="block break-all text-xs font-medium text-zinc-600">
                          {SUPPORT_EMAIL}
                        </span>
                      </span>
                    </a>
                  </div>
                </details>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
