import * as React from "react"

import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

function FormField({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="form-field"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function FormLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      className={cn("text-[13px] font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function FormHint({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="form-hint"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function FormError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="form-error"
      className={cn("text-xs font-medium text-danger", className)}
      {...props}
    />
  )
}

function NativeSelect({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        "h-11 w-full rounded-xl border border-input bg-surface px-3.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { FormField, FormLabel, FormHint, FormError, NativeSelect }
