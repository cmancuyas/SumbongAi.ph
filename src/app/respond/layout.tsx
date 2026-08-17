import { isDemoMode } from "@/lib/supabase/env";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function RespondLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDemoMode()) {
    await requireRole(["responder", "admin"]);
  }
  return children;
}
