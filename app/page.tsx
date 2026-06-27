"use client"

import Link from "next/link"
import { useFinance } from "@/lib/finance-context"
import { formatMoney } from "@/lib/format"
import { DocStatusBadge } from "@/components/status-badge"
import { PaymentActions } from "@/components/payment-actions"
import { CURRENT_USER } from "@/lib/current-user"
import { isPendingForUser } from "@/lib/approval"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/empty-state"
import { Badge } from "@/components/ui/badge"
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  Wallet,
  ArrowRight,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  icon: LucideIcon
  tone: string
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg border bg-card p-5">
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${tone}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="mt-0.5 truncate text-2xl font-semibold tabular-nums">{value}</div>
      </div>
    </div>
  )
}

export default function WorkbenchPage() {
  const { payments } = useFinance()

  const pendingPayments = payments.filter((p) => isPendingForUser(CURRENT_USER, p))
  const todayApproved = payments.filter((p) => p.status === "已完成").length
  const executing = payments.filter(
    (p) => p.status === "已完成" && p.pushStatus !== "下推成功",
  ).length
  const pendingTotal = pendingPayments.reduce((s, p) => s + p.totalPaymentAmount, 0)

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-xl font-semibold">工作台</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="待我审批"
          value={`${pendingPayments.length}`}
          icon={ClipboardCheck}
          tone="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="今日已审批"
          value={`${todayApproved}`}
          icon={CheckCircle2}
          tone="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="付款执行中"
          value={`${executing}`}
          icon={Clock}
          tone="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="待付款总额"
          value={formatMoney(pendingTotal)}
          icon={Wallet}
          tone="bg-primary/10 text-primary"
        />
      </div>

      <div className="rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-primary" />
            <h2 className="text-sm font-semibold">待办</h2>
            <Badge variant="secondary" className="ml-1">
              {pendingPayments.length}
            </Badge>
          </div>
          <Link
            href="/expense/payment"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            查看全部付款单
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {pendingPayments.length === 0 ? (
          <EmptyState message="太棒了，当前没有待审批的付款单" />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-center">付款单号</TableHead>
                  <TableHead className="text-center">单据类型</TableHead>
                  <TableHead className="text-center">往来方</TableHead>
                  <TableHead className="text-center">公司简称</TableHead>
                  <TableHead className="text-center">不含税金额</TableHead>
                  <TableHead className="text-center">付款金额</TableHead>
                  <TableHead className="text-center">费用项目</TableHead>
                  <TableHead className="text-center">状态</TableHead>
                  <TableHead className="text-center">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingPayments.map((p) => {
                  const amountExclTax = p.details.reduce((s, d) => s + d.amountExclTax, 0)
                  return (
                  <TableRow key={p.id} className="group">
                    <TableCell className="text-center">
                      <Link
                        href={`/expense/payment/${p.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {p.paymentNo}
                      </Link>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="font-normal">
                        {p.docType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">{p.counterparty}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{p.companyShortName}</TableCell>
                    <TableCell className="text-center font-mono tabular-nums">
                      {formatMoney(amountExclTax)}
                    </TableCell>
                    <TableCell className="text-center font-mono tabular-nums">
                      {formatMoney(p.totalPaymentAmount)}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {p.details[0]?.expenseItem ?? "—"}
                    </TableCell>
                    <TableCell className="text-center">
                      <DocStatusBadge status={p.status} />
                    </TableCell>
                    <TableCell className="text-center">
                      <PaymentActions payment={p} size="sm" />
                    </TableCell>
                  </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  )
}
