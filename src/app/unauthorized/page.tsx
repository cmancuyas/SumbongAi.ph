import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
  return (
    <div className="px-4 pt-16 text-center">
      <p className="text-kicker">Access control</p>
      <h1 className="mt-2 text-[28px] font-bold">Not authorized</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        This area is limited to Responders or Admins. Your Citizen role can still
        report and confirm incidents.
      </p>
      <Link href="/" className={cn(buttonVariants(), "mt-8")}>
        Return to feed
      </Link>
    </div>
  );
}
