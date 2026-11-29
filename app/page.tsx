import Link from "next/link";
import { CheckCheck, Gift, MapPinned, UsersRound, Wallet } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { InvitationFan } from "@/components/invitation-fan";
import { EVENT_TYPES } from "@/lib/event-types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const STEPS = [
  { title: "Escolha a ocasião", text: "Aniversário, mêsversário, chá de bebê, casamento e outras 14 ocasiões já vêm com título e texto sugeridos." },
  { title: "Deixe com a sua cara", text: "Foto, cores, layout, local com mapa e lista de presentes. Você vê a prévia enquanto edita." },
  { title: "Envie pelo WhatsApp", text: "A mensagem sai pronta com data, local e o link. O convite chega com foto na conversa." },
  { title: "Acompanhe as respostas", text: "Veja quem confirmou, quantos adultos e crianças vêm e quais presentes já foram escolhidos." },
];

const GUEST_FEATURES = [
  { icon: UsersRound, title: "Confirmação em segundos", text: "O convidado informa quem vai com ele, separando adultos e crianças, sem criar conta." },
  { icon: Gift, title: "Presentes sem repetição", text: "Cada sugestão pode ser reservada por uma pessoa só, com link da loja e foto do produto." },
  { icon: Wallet, title: "Presente em dinheiro por Pix", text: "Quem preferir manda um Pix direto para a conta do organizador." },
  { icon: MapPinned, title: "Endereço com mapa", text: "Um toque abre o local no aplicativo de mapas do celular." },
];

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const primaryHref = user ? "/painel" : "/entrar?modo=cadastro";
  const primaryLabel = user ? "Ir para meus convites" : "Criar meu convite grátis";

  return (
    <main className="min-h-screen overflow-hidden bg-papel">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" aria-label="Convidata, página inicial">
          <BrandMark compact />
        </Link>
        <Link
          href={user ? "/painel" : "/entrar"}
          className="rounded-full px-4 py-2 text-sm font-semibold text-tinta-media transition hover:bg-white hover:text-vinho"
        >
          {user ? "Meus convites" : "Entrar"}
        </Link>
      </header>

      {/* Abertura: a proposta e um leque de convites reais. */}
      <section className="mx-auto grid max-w-6xl items-center gap-4 px-5 pb-14 pt-6 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pb-20 lg:pt-10">
        <div className="max-w-xl">
          <h1 className="font-display text-[2.55rem] leading-[1.1] tracking-[-0.015em] text-tinta sm:text-[3.6rem]">
            Convites que chegam pelo WhatsApp e voltam com as respostas.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-8 text-tinta-suave">
            Monte o convite no celular, envie um link para a família e os amigos e acompanhe quem vem e quais presentes já foram escolhidos.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href={primaryHref}
              className="inline-flex h-12 items-center rounded-full bg-vinho px-7 text-base font-semibold text-white shadow-[0_10px_24px_-10px_rgba(122,29,54,.7)] transition hover:bg-vinho-escuro"
            >
              {primaryLabel}
            </Link>
            <a href="#como-funciona" className="text-base font-semibold text-vinho underline decoration-vinho/30 underline-offset-4 hover:decoration-vinho">
              Ver como funciona
            </a>
          </div>
          {!user && <p className="mt-4 text-sm text-tinta-suave">Grátis. Cadastro com e-mail e senha.</p>}
        </div>

        <InvitationFan />
      </section>

      {/* Ocasiões: conteúdo real do produto, rolável no celular. */}
      <section aria-labelledby="ocasioes" className="border-y border-linha bg-white">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <h2 id="ocasioes" className="text-sm font-semibold text-tinta-suave">Para todo tipo de comemoração</h2>
          <ul className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
            {EVENT_TYPES.filter((type) => type.key !== "other").map((type) => (
              <li key={type.key} className="shrink-0 rounded-full border border-linha bg-papel-claro px-3.5 py-2 text-sm text-tinta-media">
                <span aria-hidden="true">{type.emoji}</span> {type.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Como funciona: é de fato uma sequência, por isso os números. */}
      <section id="como-funciona" className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_22rem] lg:gap-16 lg:py-24">
        <div>
          <h2 className="font-display text-3xl font-bold leading-tight text-tinta sm:text-[2.6rem]">Do convite à lista de presença</h2>
          <ol className="mt-10 space-y-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2.75rem_1fr] gap-4">
                <span className="grid size-11 place-items-center rounded-full border-2 border-vinho font-display text-lg font-bold text-vinho">
                  {index + 1}
                </span>
                <div className="pt-1.5">
                  <h3 className="text-lg font-semibold text-tinta">{step.title}</h3>
                  <p className="mt-1 max-w-[36rem] leading-7 text-tinta-suave">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Como a mensagem aparece na conversa do convidado. */}
        <figure className="self-center">
          <div className="rounded-[2rem] bg-[#e7ddd3] p-4 shadow-[inset_0_0_0_1px_rgba(43,20,32,.06)]">
            <div className="ml-auto max-w-[19rem] overflow-hidden rounded-2xl rounded-tr-md bg-[#d9fdd3] font-[system-ui,sans-serif] text-[13px] leading-5 text-[#111b21] shadow-sm">
              <div className="m-1 overflow-hidden rounded-xl bg-white/70">
                <img
                  src="/exemplos/aniversario.webp"
                  alt=""
                  width={608}
                  height={320}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1.9/1] w-full bg-[#eee6ff] object-cover"
                />
                <div className="px-3 py-2">
                  <p className="font-semibold">Aniversário de Sofia — 6 anos</p>
                  <p className="text-[12px] text-[#54656f]">convidata.com.br</p>
                </div>
              </div>
              <div className="whitespace-pre-line px-3 pb-2 pt-1.5">
                {"Você está convidado(a)! 🎉\n\n"}
                <strong>Aniversário de Sofia</strong>
                {"\n📅 Sábado, 14 de março às 16h\n📍 Buffet Pula Pula\n\nVeja o convite e confirme sua presença:\n"}
                <span className="text-[#027eb5]">convidata.com.br/c/sofia-6-anos</span>
              </div>
              <p className="flex items-center justify-end gap-1 px-3 pb-1.5 text-[11px] text-[#667781]">
                16:42 <CheckCheck className="size-3.5 text-[#53bdeb]" aria-label="Lida" />
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-center text-sm text-tinta-suave">A mensagem que o Convidata monta para você enviar.</figcaption>
        </figure>
      </section>

      {/* O que o convidado encontra ao abrir o link. */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
          <h2 className="max-w-xl font-display text-3xl font-bold leading-tight text-tinta sm:text-[2.6rem]">O que o convidado encontra ao abrir o link</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {GUEST_FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-1 size-6 shrink-0 text-vinho" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-semibold text-tinta">{title}</h3>
                  <p className="mt-1 max-w-[30rem] leading-7 text-tinta-suave">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-vinho text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">Sua próxima comemoração começa aqui.</h2>
            <p className="mt-2 text-white/80">Crie o convite agora e envie ainda hoje.</p>
          </div>
          <Link href={primaryHref} className="inline-flex h-12 shrink-0 items-center rounded-full bg-white px-7 text-base font-semibold text-vinho transition hover:bg-rosado">
            {primaryLabel}
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-sm text-tinta-suave sm:flex-row sm:items-center sm:px-8">
        <BrandMark compact />
        <nav className="flex gap-5" aria-label="Rodapé">
          <Link href="/entrar" className="hover:text-vinho">Entrar</Link>
          <Link href="/entrar?modo=cadastro" className="hover:text-vinho">Criar conta</Link>
        </nav>
        <p>© {new Date().getFullYear()} Convidata</p>
      </footer>
    </main>
  );
}
