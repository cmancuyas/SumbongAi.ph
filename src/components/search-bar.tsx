import { Search, SlidersHorizontal } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SearchBar({
  placeholder = "Search incidents, streets, barangay",
  className,
  value,
  onChange,
  disabled = false,
}: {
  placeholder?: string;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Search the home feed"
        className="h-12 rounded-2xl border-border bg-surface pr-12 pl-10 text-sm text-foreground placeholder:text-muted-foreground"
      />
      <button
        type="button"
        className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground"
        aria-label="Filter settings"
      >
        <SlidersHorizontal className="size-4" />
      </button>
    </div>
  );
}
