import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { BrandMark } from "@/components/brand-mark";
import { InvitationFan } from "@/components/invitation-fan";

export default function LoginPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-papel">
      <div className="mx-auto grid min-h-screen w-full max-w-6xl lg:grid-cols-[1fr_minmax(30rem,36rem)] lg:gap-12">
        {/* Lado da marca: só no computador, para o formulário vir primeiro no celular. */}
        <section className="hidden flex-col justify-between px-8 py-8 lg:flex">
          <Link href="/" className="w-fit" aria-label="Convidata, página inicial">
            <BrandMark compact />
          </Link>
          <div>
            <h1 className="max-w-md font-display text-[2.6rem] font-bold leading-[1.06] text-tinta">
              Seu convite pronto para enviar ainda hoje.
            </h1>
            <p className="mt-4 max-w-md text-lg leading-8 text-tinta-suave">
              Monte, compartilhe pelo WhatsApp e acompanhe as confirmações em um só lugar.
            </p>
            <div className="mt-6">
              <InvitationFan size="sm" />
            </div>
          </div>
          <p className="text-sm text-tinta-suave">Grátis para criar e enviar.</p>
        </section>

        <section className="flex flex-col px-4 py-5 sm:px-6 lg:justify-center lg:py-10">
          <Link href="/" className="mb-5 w-fit lg:hidden" aria-label="Convidata, página inicial">
            <BrandMark compact />
          </Link>
          <Suspense fallback={<div className="h-96 rounded-[1.8rem] bg-white/70" />}>
            <AuthCard />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
