"use client"

import { useRouter } from "next/navigation"
import type { ReactNode } from "react"
import { ArrowLeft, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export function DetailHeader({
  title,
  subtitle,
  badges,
  actions,
}: {
  title: string
  subtitle?: string
  badges?: ReactNode
  actions?: ReactNode
}) {
  const router = useRouter()
  return (
    <div className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => router.back()}
            aria-label="返回"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">{title}</h1>
              {badges}
            </div>
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}

export function PushErrorAlert({ reason }: { reason: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
      <div>
        <div className="text-sm font-medium text-rose-700">金蝶下推失败</div>
        <p className="mt-1 text-sm text-rose-600/90">{reason}</p>
      </div>
    </div>
  )
}
