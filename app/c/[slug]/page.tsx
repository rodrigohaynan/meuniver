import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PublicInvitation } from "@/components/public-invitation";
import { PublicRsvpForm } from "@/components/public-rsvp-form";
import { PublicGiftExtras } from "@/components/public-gift-extras";
import type { GiftItem, Invitation } from "@/lib/types";
import { eventTypeFor, eventTypeMeta, defaultEventTitle } from "@/lib/event-types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const getPublishedInvitation = cache(
  async (slug: string): Promise<Invitation | null> => {
    const supabase = await createServerSupabaseClient();

    const { data } = await supabase
      .from("invitations")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    return (data as Invitation | null) ?? null;
  },
);

async function appBaseUrl() {
  // O host real vem antes de variáveis configuradas manualmente:
  // após renomear o site Netlify, NEXT_PUBLIC_APP_URL pode continuar
  // apontando para o endereço antigo e quebrar o og:image local.
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    requestHeaders.get("host")?.trim();
  const forwardedProto =
    requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();

  if (host) {
    const protocol =
      forwardedProto || (host.includes("localhost") ? "http" : "https");

    try {
      const requestedUrl = new URL(`${protocol}://${host}`);
      if (requestedUrl.hostname) return requestedUrl;
    } catch {
      // Recorre ao endereço do deploy.
    }
  }

  // URL é gerada automaticamente pelo Netlify e acompanha a renomeação.
  // A configuração pública legada deve ser apenas o último recurso.
  for (const value of [
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ]) {
    if (!value?.trim()) continue;
    try {
      return new URL(value.trim());
    } catch {
      // Tenta a próxima opção.
    }
  }

  return new URL("http://localhost:3000");
}

function metadataDescription(invitation: Invitation) {
  const text = (invitation.invitation_text ?? "").trim().replace(/\s+/g, " ");
  if (text) return text.length > 180 ? `${text.slice(0, 177).trimEnd()}...` : text;
  const title = metadataTitle(invitation);
  return `Você está convidado para ${title}. Confirme sua presença pela Convidata.`;
}

function metadataTitle(invitation: Invitation) {
  const eventTitle = (invitation.event_title ?? "").trim();
  if (eventTitle) return eventTitle;
  return defaultEventTitle(eventTypeFor(invitation), invitation.host_name ?? "");
}

function absoluteUrl(value: string | null | undefined, baseUrl: URL) {
  const clean = value?.trim();
  if (!clean) return null;

  try {
    return new URL(clean).toString();
  } catch {
    try {
      return new URL(clean, baseUrl).toString();
    } catch {
      return null;
    }
  }
}

function socialFingerprint(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function getShareVersion(
  searchParams: Record<string, string | string[] | undefined>,
) {
  const raw = searchParams.share ?? searchParams.v;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;

  const clean = value
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .slice(0, 50);

  return clean || null;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = searchParams ? await searchParams : {};
  const invitation = await getPublishedInvitation(slug);

  if (!invitation) {
    return {
      title: "Convite não encontrado — Convidata",
      robots: { index: false, follow: false },
    };
  }

  const title = metadataTitle(invitation);
  const description = metadataDescription(invitation);
  const baseUrl = await appBaseUrl();
  const canonicalUrl = new URL(`/c/${encodeURIComponent(slug)}`, baseUrl);
  const socialUrl = new URL(canonicalUrl);
  const shareVersion = getShareVersion(query);

  if (shareVersion) {
    socialUrl.searchParams.set("share", shareVersion);
  }

  /*
   * Estratégia social estável do Convidata:
   *
   * 1) imagem original em primeiro lugar: preserva o comportamento do Instagram;
   * 2) JPEG 1200x630 persistido no Supabase em segundo lugar: o WhatsApp recebe
   *    um arquivo real, leve e público, sem depender de geração dinâmica durante
   *    a leitura do crawler.
   *
   * O convite do Théo mantém a imagem estática já validada como referência.
   */
  const originalPreviewImage = absoluteUrl(invitation.hero_image_url, baseUrl);

  const cropVersion = socialFingerprint([
    invitation.updated_at ?? "",
    invitation.event_title ?? "",
    invitation.invitation_text ?? "",
    invitation.hero_image_url ?? "",
    invitation.hero_image_zoom ?? 1,
    invitation.hero_image_x ?? 50,
    invitation.hero_image_y ?? 50,
  ].join("|"));

  const croppedPreviewUrl = new URL(
    `/c/${encodeURIComponent(slug)}/og-image`,
    baseUrl,
  );
  croppedPreviewUrl.searchParams.set("v", cropVersion);

  const whatsappPreviewImage =
    slug === "theo-rhaian"
      ? new URL("/social/theo-rhaian-whatsapp.jpg", baseUrl).toString()
      : croppedPreviewUrl.toString();

  const host = (invitation.host_name ?? "").trim();
  const occasion = eventTypeMeta(eventTypeFor(invitation)).label;
  const imageAlt = host ? `Convite de ${occasion} — ${host}` : title;

  return {
    metadataBase: baseUrl,
    title: `${title} — Convidata`,
    description,
    alternates: {
      canonical: canonicalUrl.toString(),
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: "Convidata",
      title,
      description,
      url: socialUrl.toString(),
      // WhatsApp frequentemente usa apenas a PRIMEIRA og:image.
      // Para Théo, priorizar o JPEG estático local; a foto PNG original
      // pode ser grande e deve ficar apenas como alternativa.
      images: [
        ...(whatsappPreviewImage
          ? [{
              url: whatsappPreviewImage,
              width: 1200,
              height: 630,
              type: "image/jpeg",
              alt: imageAlt,
            }]
          : []),
        ...(originalPreviewImage
          ? [{
              url: originalPreviewImage,
              alt: imageAlt,
            }]
          : []),
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: whatsappPreviewImage
        ? [whatsappPreviewImage]
        : originalPreviewImage
          ? [originalPreviewImage]
          : undefined,
    },
  };
}

export default async function PublicInvitationPage({ params }: PageProps) {
  const { slug } = await params;
  const invitation = await getPublishedInvitation(slug);

  if (!invitation) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const { data: giftsData } = await supabase
    .from("gifts")
    .select("*")
    .eq("invitation_id", invitation.id)
    .order("sort_order");

  const gifts = (giftsData ?? []) as GiftItem[];

  return (
    <div className="convite-tipografia">
      <PublicInvitation
        initialInvitation={{
          ...invitation,
          gift_enabled: false,
          rsvp_enabled: false,
        }}
        initialGifts={[]}
      />
      {invitation.rsvp_enabled && <PublicRsvpForm invitation={invitation} />}
      <PublicGiftExtras
        hostName={invitation.host_name}
        themeKey={invitation.theme_key}
        giftEnabled={invitation.gift_enabled}
        giftIntroText={invitation.gift_intro_text}
        giftProfile={invitation.gift_profile ?? []}
        giftProfileEnabled={invitation.gift_profile_enabled !== false}
        giftProfileTitle={invitation.gift_profile_title}
        gifts={gifts}
      />
    </div>
  );
}
