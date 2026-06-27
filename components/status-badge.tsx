import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { DocStatus, VoucherStatus, PushStatus, AccrualPostStatus } from "@/lib/types"

const docStatusStyles: Record<DocStatus, string> = {
  审核中: "bg-amber-50 text-amber-700 border-amber-200",
  已完成: "bg-emerald-50 text-emerald-700 border-emerald-200",
  已关闭: "bg-slate-100 text-slate-500 border-slate-200",
}

const voucherStatusStyles: Record<VoucherStatus, string> = {
  已创建: "bg-slate-100 text-slate-600 border-slate-200",
  已提交: "bg-sky-50 text-sky-700 border-sky-200",
  已记账: "bg-emerald-50 text-emerald-700 border-emerald-200",
  已红冲: "bg-rose-50 text-rose-700 border-rose-200",
}

const pushStatusStyles: Record<PushStatus, string> = {
  未下推: "bg-slate-100 text-slate-500 border-slate-200",
  下推成功: "bg-emerald-50 text-emerald-700 border-emerald-200",
  下推失败: "bg-rose-50 text-rose-700 border-rose-200",
}

const syncStatusStyles: Record<string, string> = {
  已同步: "bg-emerald-50 text-emerald-700 border-emerald-200",
  同步中: "bg-sky-50 text-sky-700 border-sky-200",
  同步失败: "bg-rose-50 text-rose-700 border-rose-200",
}

export function SyncStatusBadge({ status }: { status: "已同步" | "同步中" | "同步失败" }) {
  return (
    <Badge variant="outline" className={cn("font-medium", syncStatusStyles[status])}>
      {status}
    </Badge>
  )
}

export function DocStatusBadge({ status }: { status: DocStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", docStatusStyles[status])}>
      {status}
    </Badge>
  )
}

export function VoucherStatusBadge({ status }: { status: VoucherStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", voucherStatusStyles[status])}>
      {status}
    </Badge>
  )
}

const accrualStatusStyles: Record<AccrualPostStatus, string> = {
  未计提: "bg-slate-100 text-slate-500 border-slate-200",
  部分计提: "bg-sky-50 text-sky-700 border-sky-200",
  已完成计提: "bg-emerald-50 text-emerald-700 border-emerald-200",
  计提失败: "bg-rose-50 text-rose-700 border-rose-200",
}

export function AccrualStatusBadge({ status }: { status: AccrualPostStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", accrualStatusStyles[status])}>
      {status}
    </Badge>
  )
}

export function PushStatusBadge({ status }: { status: PushStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", pushStatusStyles[status])}>
      {status}
    </Badge>
  )
}
