"use client"

import { useRouter } from "next/navigation"
import { Bell, CheckCheck, FileCheck2, CreditCard, ListChecks } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useFinance } from "@/lib/finance-context"
import { cn } from "@/lib/utils"
import type { Notification } from "@/lib/types"

const moduleRoute: Record<Notification["targetModule"], string> = {
  application: "/expense/application",
  payment: "/expense/payment",
  reimbursement: "/expense/reimbursement",
}

const typeIcon = {
  凭证: FileCheck2,
  付款: CreditCard,
  分拣: ListChecks,
}

export function NotificationCenter() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useFinance()
  const router = useRouter()
  const unread = notifications.filter((n) => !n.read).length

  return (
    <Popover>
      <PopoverTrigger
        className="relative flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="通知中心"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
            {unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-semibold">通知中心</span>
          <button
            onClick={markAllNotificationsRead}
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            全部已读
          </button>
        </div>
        <ScrollArea className="max-h-96">
          <div className="divide-y">
            {notifications.map((n) => {
              const Icon = typeIcon[n.type]
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id)
                    router.push(`${moduleRoute[n.targetModule]}/${n.targetId}`)
                  }}
                  className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60"
                >
                  <div
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      n.result === "失败"
                        ? "bg-rose-50 text-rose-600"
                        : "bg-emerald-50 text-emerald-600",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{n.title}</span>
                      {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.desc}</p>
                    <span className="mt-1 block text-[11px] text-muted-foreground/70">{n.time}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </ScrollArea>
        <div className="border-t px-4 py-2 text-center">
          <Button variant="ghost" size="sm" className="h-7 w-full text-xs text-muted-foreground">
            查看全部通知
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
