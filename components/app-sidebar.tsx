"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  FileText,
  Wallet,
  Receipt,
  Database,
  CircleDollarSign,
  ChevronDown,
} from "lucide-react"
import { useState } from "react"

const nav = [
  { href: "/", label: "工作台", icon: LayoutDashboard },
  {
    label: "费用管理",
    icon: Wallet,
    children: [
      { href: "/expense/application", label: "费用申请单", icon: FileText },
      { href: "/expense/payment", label: "费用付款单", icon: CircleDollarSign },
      { href: "/expense/reimbursement", label: "费用报销单", icon: Receipt },
    ],
  },
  { href: "/basic-data", label: "基础资料", icon: Database },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [expenseOpen, setExpenseOpen] = useState(true)

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
          <CircleDollarSign className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">财务中台</div>
          <div className="text-[11px] text-sidebar-foreground/60">Finance Platform</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {nav.map((item) => {
          if (item.children) {
            const active = item.children.some((c) => pathname.startsWith(c.href))
            return (
              <div key={item.label}>
                <button
                  onClick={() => setExpenseOpen((v) => !v)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-white"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white",
                  )}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={cn("h-4 w-4 transition-transform", expenseOpen && "rotate-180")}
                  />
                </button>
                {expenseOpen && (
                  <div className="mt-1 space-y-1 pl-4">
                    {item.children.map((child) => {
                      const childActive = pathname.startsWith(child.href)
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                            childActive
                              ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                              : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white",
                          )}
                        >
                          <child.icon className="h-4 w-4" />
                          {child.label}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          }
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href!)
          return (
            <Link
              key={item.href}
              href={item.href!}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white",
              )}
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border px-5 py-3 text-[11px] text-sidebar-foreground/50">
        v1.0 · 财务共享服务中心
      </div>
    </aside>
  )
}
