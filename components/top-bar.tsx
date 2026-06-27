"use client"

import { NotificationCenter } from "./notification-center"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CURRENT_USER } from "@/lib/current-user"

export function TopBar() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">
          财务IFS
        </span>
        <span>·</span>
        <span>工作台</span>
      </div>

      <div className="flex items-center gap-2">
        <NotificationCenter />
        <div className="mx-1 h-6 w-px bg-border" />
        <div className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 select-none">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-xs text-primary-foreground">
              {CURRENT_USER.name.slice(-2)}
            </AvatarFallback>
          </Avatar>
          <div className="text-left leading-tight">
            <div className="text-sm font-medium">{CURRENT_USER.name}</div>
            <div className="text-[11px] text-muted-foreground">{CURRENT_USER.role}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
