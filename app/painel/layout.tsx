import Link from "next/link";
import { ShieldCheck, UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { BrandMark } from "@/components/brand-mark";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");

  const [{ data: adminAccess }] = await Promise.all([
    supabase.from("site_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
  ]);
  const displayName = String(user.user_metadata?.full_name ?? "").trim();

  return (
    <main className="min-h-screen bg-papel">
      <header className="sticky top-0 z-40 border-b border-linha bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link href="/painel" className="flex items-center">
            <BrandMark compact />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden max-w-44 truncate text-sm text-tinta-suave lg:block">
              {displayName || user.email}
            </span>
            {adminAccess && (
              <Link
                href="/admin"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-vinho px-3 text-sm font-bold text-white transition hover:bg-vinho-escuro sm:px-4"
              >
                <ShieldCheck className="size-4" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
            <Link
              href="/painel/minha-conta"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-linha-forte bg-white px-3 text-sm font-bold text-tinta-media transition hover:bg-papel-claro sm:px-4"
            >
              <UserRound className="size-4" />
              <span className="hidden sm:inline">Minha conta</span>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      {children}
    </main>
  );
}
