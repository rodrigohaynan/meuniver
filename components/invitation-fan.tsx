import { CalendarDays, MapPin } from "lucide-react";
import { getTheme } from "@/lib/themes";

// Leque de convites de exemplo, desenhados com as cores reais dos temas.
// É o elemento de destaque da página inicial e da tela de login.

type Sample = {
  theme: string;
  /** Foto ilustrativa gerada por IA (pessoas fictícias). */
  photo: string;
  kind: string;
  title: string;
  date: string;
  place: string;
  turn: string;
};

const SAMPLES: Sample[] = [
  { theme: "kids-confetti", photo: "/exemplos/aniversario.webp", kind: "Aniversário", title: "Sofia faz 6 anos", date: "Sáb., 14 de março · 16h", place: "Buffet Pula Pula", turn: "-7deg" },
  { theme: "sage", photo: "/exemplos/casamento.webp", kind: "Casamento", title: "Ana e Pedro", date: "Sáb., 9 de maio · 17h", place: "Chácara Recanto", turn: "1.5deg" },
  { theme: "wine-rose", photo: "/exemplos/mesversario.webp", kind: "Mêsversário", title: "Théo, 6 meses", date: "Dom., 22 de março · 15h", place: "Casa da vovó", turn: "8deg" },
];

function SampleCard({ sample, className = "" }: { sample: Sample; className?: string }) {
  const { colors } = getTheme(sample.theme);
  return (
    <div
      className={`convite-tipografia w-[12.5rem] rounded-[1.4rem] border p-2.5 shadow-[0_18px_40px_-18px_rgba(43,20,32,.45)] sm:w-[15rem] ${className}`}
      style={{ background: colors.panel, borderColor: colors.border, color: colors.text, ["--giro" as string]: sample.turn }}
      aria-hidden="true"
    >
      <img
        src={sample.photo}
        alt=""
        width={480}
        height={288}
        loading="eager"
        decoding="async"
        className="aspect-[5/3] w-full rounded-[1rem] object-cover"
        style={{ background: colors.accentSoft }}
      />
      <div className="px-2 pb-3 pt-3.5 text-center">
        <p className="text-[11px] font-semibold" style={{ color: colors.muted }}>
          {sample.kind}
        </p>
        <p className="mt-1 font-display text-[1.35rem] font-bold leading-tight">{sample.title}</p>
        <div className="mt-3 space-y-1 text-left text-[11px] leading-4" style={{ color: colors.muted }}>
          <p className="flex items-center gap-1.5"><CalendarDays className="size-3.5 shrink-0" style={{ color: colors.accent }} /> {sample.date}</p>
          <p className="flex items-center gap-1.5"><MapPin className="size-3.5 shrink-0" style={{ color: colors.accent }} /> {sample.place}</p>
        </div>
        <span className="mt-3.5 block rounded-full py-2 text-[11px] font-bold text-white" style={{ background: colors.accent }}>
          Confirmar presença
        </span>
      </div>
    </div>
  );
}

export function InvitationFan({ size = "lg" }: { size?: "lg" | "sm" }) {
  return (
    <div
      className={`convite-leque relative mx-auto flex items-end justify-center ${size === "lg" ? "h-[23rem] sm:h-[27rem]" : "h-[21rem]"}`}
      role="img"
      aria-label="Exemplos de convites: aniversário infantil, casamento e mêsversário"
    >
      <SampleCard sample={SAMPLES[0]} className="absolute bottom-6 left-1/2 -translate-x-[88%] origin-bottom-right sm:-translate-x-[104%]" />
      <SampleCard sample={SAMPLES[2]} className="absolute bottom-6 left-1/2 -translate-x-[12%] origin-bottom-left sm:translate-x-[4%]" />
      <SampleCard sample={SAMPLES[1]} className="relative z-10 mb-0" />
    </div>
  );
}
