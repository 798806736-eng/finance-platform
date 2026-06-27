import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

// 详情区块容器（带标题的卡片）
export function SectionCard({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("rounded-lg border bg-card", className)}>
      <div className="flex items-center justify-between border-b px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-primary" />
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

// 字段网格（表头/主表字段）
export function FieldGrid({
  children,
  cols = 3,
}: {
  children: ReactNode
  cols?: 2 | 3 | 4
}) {
  const colClass =
    cols === 4
      ? "md:grid-cols-3 lg:grid-cols-4"
      : cols === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-2 lg:grid-cols-3"
  return <dl className={cn("grid grid-cols-1 gap-x-8 gap-y-4", colClass)}>{children}</dl>
}

export function Field({
  label,
  children,
  money,
  emphasize,
  valueAlign = money ? "right" : "left",
}: {
  label: string
  children: ReactNode
  money?: boolean
  emphasize?: boolean
  valueAlign?: "left" | "right"
}) {
  return (
    <div className="min-w-0">
      <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "break-words text-sm text-foreground",
          money && "font-mono tabular-nums",
          valueAlign === "right" && "text-right",
          emphasize && "font-semibold",
        )}
      >
        {children ?? <span className="text-muted-foreground/50">—</span>}
      </dd>
    </div>
  )
}
