import { isDemoMode } from "@/lib/supabase/env";
import { requireRole } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDemoMode()) {
    await requireRole("admin");
  }

  return <AdminShell>{children}</AdminShell>;
}
