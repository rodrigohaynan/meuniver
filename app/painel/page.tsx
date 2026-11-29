import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CalendarDays, CircleDollarSign, Plus, Settings2 } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Invitation } from "@/lib/types";
import { eventTypeFor, eventTypeMeta, eventUsesAge } from "@/lib/event-types";
import { ShareInvitationButton } from "@/components/share-invitation-button";

function formatAge(age: number | null, ageUnit: Invitation["age_unit"] = "years") {
  const value = Math.max(1, Math.round(Number(age) || 1));
  if (ageUnit === "months") return `${value} ${value === 1 ? "mês" : "meses"}`;
  return `${value} ${value === 1 ? "ano" : "anos"}`;
}

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) redirect("/entrar");

  // Convites publicados são visíveis publicamente para convidados, mas o painel
  // do organizador deve listar SOMENTE os convites pertencentes à conta autenticada.
  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Não foi possível carregar seus convites.");
  const invitations = (data ?? []) as Invitation[];

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[2.3rem] font-bold leading-tight text-tinta">Meus convites</h1>
          <p className="mt-1 text-tinta-suave">
            {invitations.length === 0
              ? "Crie, publique e acompanhe seus convites em um só lugar."
              : `${invitations.length} ${invitations.length === 1 ? "convite" : "convites"} • ${invitations.filter((item) => item.status === "published").length} publicado(s)`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/painel/pagamentos" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-linha-forte bg-white px-5 font-semibold text-tinta-media transition hover:border-vinho-claro">
            <CircleDollarSign className="size-4" /> Recebimentos
          </Link>
          <Link href="/painel/novo" className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-vinho px-5 font-semibold text-white shadow-[0_10px_24px_-12px_rgba(122,29,54,.7)] transition hover:bg-vinho-escuro">
            <Plus className="size-4" /> Novo convite
          </Link>
        </div>
      </div>

      {invitations.length === 0 ? (
        <section className="mt-8 rounded-[2rem] border border-dashed border-linha-forte bg-white px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rosado text-vinho"><CalendarDays className="size-6" /></span>
          <h2 className="mt-5 font-display text-2xl font-bold text-tinta">Seu primeiro convite começa aqui</h2>
          <p className="mx-auto mt-2 max-w-lg text-tinta-suave">Escolha a ocasião, coloque uma foto e envie o link pelo WhatsApp. Leva poucos minutos.</p>
          <Link href="/painel/novo" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-vinho px-5 font-semibold text-white"><Plus className="size-4" /> Criar convite</Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {invitations.map((invitation) => (
            <article key={invitation.id} className="overflow-hidden rounded-[1.6rem] border border-linha bg-white">
              <div className="relative h-36 overflow-hidden bg-rosado">
                {invitation.hero_image_url ? (
                  <img
                    src={invitation.hero_image_url}
                    alt=""
                    className="h-full w-full object-cover"
                    style={{
                      objectPosition: `${Math.max(0, Math.min(100, invitation.hero_image_x ?? 50))}% ${Math.max(0, Math.min(100, invitation.hero_image_y ?? 50))}%`,
                      transform: `scale(${Math.max(1, Math.min(2.5, invitation.hero_image_zoom ?? 1))})`,
                      transformOrigin: "center",
                    }}
                  />
                ) : (
                  <div className="grid h-full place-items-center text-4xl">{eventTypeMeta(eventTypeFor(invitation)).emoji}</div>
                )}
              </div>
              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${invitation.status === "published" ? "bg-[#e5f3e8] text-[#326443]" : "bg-rosado text-tinta-suave"}`}>
                      {invitation.status === "published" ? "Publicado" : "Rascunho"}
                    </span>
                    {invitation.billing_status === "pending" && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">Pagamento pendente</span>}
                    {invitation.billing_status === "paid" && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">Pago</span>}
                    {invitation.billing_status === "exempt" && <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">Isento</span>}
                  </div>
                  <span className="text-xs font-semibold text-tinta-suave">{invitation.event_date ? new Date(`${invitation.event_date}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Sem data"}</span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-tinta">{invitation.event_title}</h2>
                <p className="mt-1 text-sm text-tinta-suave">{eventTypeMeta(eventTypeFor(invitation)).label}{invitation.host_name ? ` • ${invitation.host_name}` : ""}{eventUsesAge(eventTypeFor(invitation)) ? ` • ${formatAge(invitation.age, invitation.age_unit)}` : ""}</p>
                {invitation.billing_status === "pending" && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">Monte e confira o convite; a publicação é liberada com um PIX único na tela de edição.</p>}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/painel/convites/${invitation.id}`} className="inline-flex h-10 items-center gap-2 rounded-full bg-vinho px-4 text-sm font-semibold text-white transition hover:bg-vinho-escuro"><Settings2 className="size-4" /> Editar</Link>
                  {invitation.status === "published" && (
                    <>
                      <Link href={`/c/${invitation.slug}`} target="_blank" className="inline-flex h-10 items-center gap-2 rounded-full border border-linha-forte px-4 text-sm font-semibold text-tinta-media transition hover:border-vinho-claro">
                        Abrir <ArrowUpRight className="size-4" />
                      </Link>
                      <ShareInvitationButton invitation={invitation} />
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
