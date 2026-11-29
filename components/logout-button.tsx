"use client";

import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  async function logout() {
    const supabase = createClient();

    try {
      await fetch("/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } finally {
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      window.location.replace("/");
    }
  }

  return (
    <button type="button" onClick={() => void logout()} className="inline-flex h-10 items-center gap-2 rounded-full border border-linha-forte bg-white px-4 text-sm font-bold text-tinta-media">
      <LogOut className="size-4" /> Sair
    </button>
  );
}
