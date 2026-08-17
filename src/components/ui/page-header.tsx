import { cn } from "@/lib/utils"

export function PageHeader({
  kicker,
  title,
  description,
  action,
  className,
}: {
  kicker?: string
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("mb-5 flex items-end justify-between gap-3", className)}>
      <div>
        {kicker ? <p className="text-kicker">{kicker}</p> : null}
        <h1 className="mt-1 text-h1 font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </header>
  )
}
