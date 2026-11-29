"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Gift, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { GiftProfileItem } from "@/lib/types";

const SUGGESTED_LABELS = [
  "Calçado",
  "Camiseta / blusa",
  "Calça / short",
  "Vestido",
  "Fralda",
  "Anel / diâmetro do dedo",
  "Roupas",
  "Cores preferidas",
  "Temas / hobbies / interesses",
  "Outras observações",
];

function cleanProfile(items: GiftProfileItem[]) {
  return items
    .map((item) => ({
      label: item.label.trim().replace(/\s+/g, " ").slice(0, 60),
      value: item.value.trim().replace(/\s+/g, " ").slice(0, 220),
    }))
    .filter((item) => item.label.length >= 2 && item.value.length >= 1)
    .slice(0, 20);
}

export function GiftProfileEditor({
  invitationId,
  hostName,
  initialProfile,
  initialEnabled = true,
  initialTitle = "",
}: {
  invitationId: string;
  hostName: string;
  initialProfile: GiftProfileItem[];
  initialEnabled?: boolean;
  initialTitle?: string;
}) {
  const [items, setItems] = useState<GiftProfileItem[]>(
    Array.isArray(initialProfile) ? initialProfile : [],
  );
  const [enabled, setEnabled] = useState(initialEnabled);
  const [title, setTitle] = useState(initialTitle);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const supabase = useMemo(() => createClient(), []);
  const defaultTitle = `Tamanhos e preferências de ${hostName || "quem está comemorando"}`;
  const savedCount = cleanProfile(items).length;
  const status = !savedCount ? "Vazia" : enabled ? "Visível no convite" : "Oculta no convite";

  function updateItem(index: number, patch: Partial<GiftProfileItem>) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  }

  function addItem() {
    if (items.length >= 20) return;
    setItems((current) => [...current, { label: "", value: "" }]);
  }

  function removeItem(index: number) {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function save(nextEnabled = enabled) {
    if (saving) return;
    setSaving(true);
    setMessage("");

    const profile = cleanProfile(items);
    const cleanTitle = title.trim().replace(/\s+/g, " ").slice(0, 90);
    const { error } = await supabase
      .from("invitations")
      .update({
        gift_profile: profile,
        gift_profile_enabled: nextEnabled,
        gift_profile_title: cleanTitle || null,
      })
      .eq("id", invitationId);

    setSaving(false);
    if (error) {
      setMessageOk(false);
      setMessage(`Não foi possível salvar: ${error.message}`);
      return;
    }

    setItems(profile);
    setTitle(cleanTitle);
    setEnabled(nextEnabled);
    setMessageOk(true);
    setMessage(
      nextEnabled === enabled
        ? "Informações salvas."
        : nextEnabled
          ? "Seção visível no convite."
          : "Seção ocultada do convite. As informações continuam salvas.",
    );
  }

  function clearAll() {
    if (!items.length) return;
    if (!window.confirm("Apagar todas as informações de tamanhos e preferências?")) return;
    setItems([]);
    setMessage("");
  }

  return (
    <details className="mb-6 overflow-hidden rounded-[1.8rem] border border-linha bg-papel-claro shadow-[0_12px_40px_rgba(83,48,58,.045)]">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 sm:px-7">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rosado text-vinho">
          <Gift className="size-4.5" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-xl font-bold text-tinta">Tamanhos e preferências para presentes</span>
          <span className="mt-0.5 block text-sm text-tinta-suave">Ajude os convidados a acertar no presente de {hostName || "quem está comemorando"}.</span>
        </span>
        <span className={`ml-auto shrink-0 rounded-full px-3 py-1 text-xs font-bold ${status === "Visível no convite" ? "bg-emerald-50 text-emerald-700" : status === "Oculta no convite" ? "bg-rosado text-vinho" : "bg-papel-claro text-tinta-suave"}`}>
          {status}
        </span>
      </summary>

      <div className="border-t border-linha px-5 py-5 sm:px-7">
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-linha bg-white px-4 py-3">
          <span className="flex items-center gap-3">
            {enabled ? <Eye className="size-4.5 text-emerald-700" /> : <EyeOff className="size-4.5 text-vinho" />}
            <span>
              <span className="block text-sm font-bold text-tinta">Mostrar esta seção no convite</span>
              <span className="block text-xs text-tinta-suave">Desative para esconder dos convidados sem apagar as informações.</span>
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={enabled}
            disabled={saving}
            onChange={(event) => void save(event.target.checked)}
            className="size-5 shrink-0 accent-vinho"
            aria-label="Mostrar a seção de tamanhos e preferências no convite"
          />
        </label>

        <label className="mt-4 block text-sm font-bold text-tinta">
          Título da seção
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={90}
            placeholder={defaultTitle}
            className="mt-2 h-10 w-full rounded-xl border border-linha-forte px-3 text-sm font-normal outline-none focus:border-vinho-claro"
          />
          <span className="mt-1 block text-xs font-normal text-tinta-suave">Deixe em branco para usar o título padrão.</span>
        </label>

        <p className="mt-4 text-sm leading-6 text-tinta-suave">
          Cadastre somente informações úteis. Você pode usar os exemplos abaixo ou criar qualquer outro campo, como numeração de roupa, tamanho de capacete, pulseira, preferências, restrições ou medidas.
        </p>

        <div className="mt-4 space-y-3">
          {items.map((item, index) => (
            <div key={`${index}-${item.label}`} className="grid gap-2 rounded-2xl border border-linha bg-white p-3 sm:grid-cols-[minmax(150px,.7fr)_minmax(220px,1.3fr)_auto] sm:items-center">
              <input
                value={item.label}
                onChange={(event) => updateItem(index, { label: event.target.value })}
                maxLength={60}
                placeholder="Informação"
                list="gift-profile-labels"
                className="h-10 rounded-xl border border-linha-forte px-3 text-sm outline-none focus:border-vinho-claro"
              />
              <input
                value={item.value}
                onChange={(event) => updateItem(index, { value: event.target.value })}
                maxLength={220}
                placeholder="Ex.: 20/21, tamanho M, aro 18..."
                className="h-10 rounded-xl border border-linha-forte px-3 text-sm outline-none focus:border-vinho-claro"
              />
              <button type="button" onClick={() => removeItem(index)} className="inline-flex size-10 items-center justify-center rounded-full text-red-700 hover:bg-red-50" aria-label="Remover informação">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}

          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-linha-forte px-5 py-7 text-center text-sm text-tinta-suave">
              Nenhuma informação cadastrada ainda.
            </div>
          )}
        </div>

        <datalist id="gift-profile-labels">
          {SUGGESTED_LABELS.map((label) => <option key={label} value={label} />)}
        </datalist>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={addItem} disabled={items.length >= 20} className="inline-flex h-10 items-center gap-2 rounded-full border border-linha-forte bg-white px-4 text-sm font-bold text-tinta-media disabled:opacity-50">
            <Plus className="size-4" /> Adicionar informação
          </button>
          {items.length > 0 && (
            <button type="button" onClick={clearAll} disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50">
              <Trash2 className="size-4" /> Apagar tudo
            </button>
          )}
          <button type="button" onClick={() => void save()} disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-full bg-vinho px-5 text-sm font-bold text-white disabled:opacity-50">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Salvar informações
          </button>
          {message && <span className={`text-sm font-bold ${messageOk ? "text-emerald-700" : "text-red-700"}`}>{message}</span>}
        </div>
      </div>
    </details>
  );
}
