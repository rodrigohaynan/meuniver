"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleDollarSign, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_GIFT_INTRO_TEXT } from "@/lib/gift-copy";
import { TEMPLATES } from "@/lib/themes";
import { EVENT_TYPES, eventTypeMeta, eventUsesAge, defaultEventTitle, defaultInvitationText, type EventType } from "@/lib/event-types";
import type { GiftProfileItem } from "@/lib/types";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 45);
}

const GIFT_FIELDS = [
  { key: "shoe", label: "Calçado", placeholder: "Ex.: 20/21, 37..." },
  { key: "shirt", label: "Camiseta / blusa", placeholder: "Ex.: 2 anos, M..." },
  { key: "pants", label: "Calça / short", placeholder: "Ex.: 2 anos, 40..." },
  { key: "dress", label: "Vestido", placeholder: "Ex.: 2 anos, M..." },
  { key: "diaper", label: "Fralda", placeholder: "Ex.: M, G, XG..." },
  { key: "ring", label: "Anel / diâmetro do dedo", placeholder: "Ex.: aro 18 ou 17,5 mm" },
] as const;

type GiftFieldKey = (typeof GIFT_FIELDS)[number]["key"];
type GiftForm = Record<GiftFieldKey, string> & {
  colors: string;
  interests: string;
  notes: string;
};

const EMPTY_GIFT_FORM: GiftForm = {
  shoe: "",
  shirt: "",
  pants: "",
  dress: "",
  diaper: "",
  ring: "",
  colors: "",
  interests: "",
  notes: "",
};

function buildGiftProfile(form: GiftForm): GiftProfileItem[] {
  const rows: GiftProfileItem[] = GIFT_FIELDS
    .map((field) => ({ label: field.label, value: form[field.key].trim() }))
    .filter((item) => item.value);

  if (form.colors.trim()) rows.push({ label: "Cores preferidas", value: form.colors.trim() });
  if (form.interests.trim()) rows.push({ label: "Temas / hobbies / interesses", value: form.interests.trim() });
  if (form.notes.trim()) rows.push({ label: "Outras observações", value: form.notes.trim() });
  return rows;
}

export function NewInvitationForm({
  billingNotice = "",
  billingRequired = false,
}: {
  billingNotice?: string;
  billingRequired?: boolean;
}) {
  const router = useRouter();
  const [templateKey, setTemplateKey] = useState(TEMPLATES[0].key);
  const [hostName, setHostName] = useState("");
  const [eventType, setEventType] = useState<EventType>("birthday");
  const [age, setAge] = useState(30);
  const [eventSubtitle, setEventSubtitle] = useState("");
  const ageUnit = eventType === "monthiversary" ? "months" : "years";
  const usesAge = eventUsesAge(eventType);
  const eventMeta = eventTypeMeta(eventType);
  const [giftForm, setGiftForm] = useState<GiftForm>(EMPTY_GIFT_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function updateGiftField(key: keyof GiftForm, value: string) {
    setGiftForm((current) => ({ ...current, [key]: value }));
  }

  async function createInvitation() {
    if (hostName.trim().length < 2 || busy) return;
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sua sessão expirou.");

      const template = TEMPLATES.find((item) => item.key === templateKey) ?? TEMPLATES[0];
      const suffix = Math.random().toString(36).slice(2, 6);
      const prefix = eventType === "monthiversary" ? "mesversario" : eventType === "birthday" ? "aniversario" : eventType;
      const slug = `${prefix}-${slugify(hostName) || "convite"}-${suffix}`;

      const { data, error: insertError } = await supabase
        .from("invitations")
        .insert({
          owner_id: user.id,
          slug,
          status: "draft",
          event_type: eventType,
          event_subtitle: eventSubtitle.trim() || null,
          event_title: defaultEventTitle(eventType, hostName),
          host_name: hostName.trim(),
          age: usesAge ? Math.max(1, Math.min(ageUnit === "months" ? 12 : 120, Math.round(age || 1))) : null,
          age_unit: usesAge ? ageUnit : null,
          event_date: null,
          event_time: "",
          location_name: "",
          address: "",
          maps_url: "",
          invitation_text: defaultInvitationText(eventType),
          rsvp_note: "Confirme todas as pessoas que irão com você e informe se são adultos ou crianças.",
          theme_key: template.theme,
          layout_key: template.layout,
          gift_enabled: true,
          gift_intro_text: DEFAULT_GIFT_INTRO_TEXT,
          gift_profile: buildGiftProfile(giftForm),
          rsvp_enabled: true,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;
      router.push(`/painel/convites/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar o convite.");
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="rounded-[1.7rem] border border-linha-forte bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl font-bold text-tinta">1. Qual é o tipo de evento?</h2>
        <p className="mt-1 text-sm text-tinta-suave">Selecione a ocasião para personalizar o convite e os campos necessários.</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {EVENT_TYPES.map((item) => (
            <button key={item.key} type="button" onClick={() => {
              setEventType(item.key);
              if (item.key === "monthiversary") setAge((value) => Math.max(1, Math.min(12, value > 12 ? 1 : value)));
            }} aria-pressed={eventType === item.key}
              className={`flex min-h-20 flex-col items-start justify-center gap-1 rounded-xl border px-3 py-3 text-left transition ${eventType === item.key ? "border-vinho-claro bg-papel-claro ring-2 ring-vinho-claro/10" : "border-linha-forte bg-white hover:border-vinho-claro"}`}>
              <span className="text-xl" aria-hidden="true">{item.emoji}</span>
              <span className="text-sm font-bold text-tinta">{item.label}</span>
            </button>
          ))}
        </div>
        <div className={`mt-5 grid gap-4 ${usesAge ? "sm:grid-cols-[minmax(0,1fr)_160px]" : ""}`}>
          <label>
            <span className="text-sm font-bold text-tinta-media">{eventMeta.hostLabel}</span>
            <input value={hostName} onChange={(event) => setHostName(event.target.value)} maxLength={80} placeholder={eventMeta.placeholder}
              className="mt-2 h-12 w-full rounded-xl border border-linha-forte px-4 outline-none focus:border-vinho-claro focus:ring-2 focus:ring-vinho-claro/10" />
          </label>
          {usesAge && (
            <label>
              <span className="text-sm font-bold text-tinta-media">{ageUnit === "months" ? "Meses" : "Idade"}</span>
              <input type="number" min={1} max={ageUnit === "months" ? 12 : 120} value={age}
                onChange={(event) => setAge(Math.max(1, Math.min(ageUnit === "months" ? 12 : 120, Number(event.target.value) || 1)))}
                className="mt-2 h-12 w-full rounded-xl border border-linha-forte px-4 outline-none focus:border-vinho-claro" />
            </label>
          )}
        </div>
        <label className="mt-4 block">
          <span className="text-sm font-bold text-tinta-media">Subtítulo do evento <span className="font-normal text-tinta-suave">(opcional)</span></span>
          <input value={eventSubtitle} onChange={(event) => setEventSubtitle(event.target.value)} maxLength={160}
            placeholder="Ex.: Uma noite para celebrar com amigos"
            className="mt-2 h-12 w-full rounded-xl border border-linha-forte px-4 outline-none focus:border-vinho-claro" />
        </label>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-2xl font-bold text-tinta">2. Escolha o visual do convite</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TEMPLATES.map((template) => (
            <button key={template.key} type="button" onClick={() => setTemplateKey(template.key)} aria-pressed={templateKey === template.key}
              className={`rounded-[1.4rem] border p-4 text-left transition ${templateKey === template.key ? "border-vinho-claro bg-papel-claro ring-2 ring-vinho-claro/10" : "border-linha-forte bg-white hover:border-vinho-claro"}`}>
              <span className="text-2xl">{template.emoji}</span>
              <p className="mt-3 font-display text-lg font-bold text-tinta">{template.label}</p>
              <p className="mt-1 text-xs text-tinta-suave">{template.layout === "kids" ? "Layout infantil" : template.layout === "elegant" ? "Layout elegante" : "Layout moderno"}</p>
            </button>
          ))}
        </div>
      </div>

      <details className="mt-5 rounded-[1.7rem] border border-linha-forte bg-white p-5 sm:p-6">
        <summary className="cursor-pointer font-display text-xl font-bold text-tinta">Tamanhos e preferências para presentes <span className="font-sans text-sm font-normal text-tinta-suave">(opcional)</span></summary>
        <p className="mt-2 text-sm leading-6 text-tinta-suave">Preencha somente o que fizer sentido. Essas informações ajudam os convidados a escolher roupas, calçados e outros presentes no tamanho certo.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GIFT_FIELDS.map((field) => (
            <label key={field.key}>
              <span className="text-sm font-bold text-tinta-media">{field.label}</span>
              <input value={giftForm[field.key]} onChange={(event) => updateGiftField(field.key, event.target.value)} maxLength={120} placeholder={field.placeholder} className="mt-2 h-11 w-full rounded-xl border border-linha-forte px-3 outline-none focus:border-vinho-claro" />
            </label>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label><span className="text-sm font-bold text-tinta-media">Cores preferidas</span><input value={giftForm.colors} onChange={(event) => updateGiftField("colors", event.target.value)} maxLength={160} placeholder="Ex.: azul, verde, tons neutros" className="mt-2 h-11 w-full rounded-xl border border-linha-forte px-3 outline-none focus:border-vinho-claro" /></label>
          <label><span className="text-sm font-bold text-tinta-media">Temas, personagens, hobbies ou interesses</span><input value={giftForm.interests} onChange={(event) => updateGiftField("interests", event.target.value)} maxLength={200} placeholder="Ex.: dinossauros, futebol, desenho..." className="mt-2 h-11 w-full rounded-xl border border-linha-forte px-3 outline-none focus:border-vinho-claro" /></label>
        </div>
        <label className="mt-4 block"><span className="text-sm font-bold text-tinta-media">Outras observações úteis</span><textarea value={giftForm.notes} onChange={(event) => updateGiftField("notes", event.target.value)} maxLength={400} rows={3} placeholder="Ex.: prefere roupas sem gola, já tem muitos brinquedos de determinado tipo..." className="mt-2 w-full rounded-xl border border-linha-forte px-3 py-3 outline-none focus:border-vinho-claro" /></label>
      </details>

      {billingNotice && (
        <div className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-4 ${billingRequired ? "border-amber-200 bg-amber-50 text-amber-950" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}>
          <CircleDollarSign className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm font-bold leading-6">{billingNotice}</p>
        </div>
      )}

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button type="button" onClick={() => void createInvitation()} disabled={busy || hostName.trim().length < 2} className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-vinho px-6 font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
        Criar e começar a editar
      </button>
    </div>
  );
}
