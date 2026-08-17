import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const inputVariants = cva(
  "w-full min-w-0 border border-input bg-surface text-base text-foreground transition-colors outline-none file:inline-flex file:border-0 file:bg-transparent file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20",
  {
    variants: {
      fieldSize: {
        sm: "h-9 rounded-lg px-3 text-sm",
        default: "h-11 rounded-xl px-3.5 text-sm",
        lg: "h-12 rounded-2xl px-4 text-sm",
      },
    },
    defaultVariants: {
      fieldSize: "default",
    },
  }
)

function Input({
  className,
  type,
  fieldSize,
  ...props
}: React.ComponentProps<"input"> & VariantProps<typeof inputVariants>) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(inputVariants({ fieldSize }), className)}
      {...props}
    />
  )
}

export { Input, inputVariants }
