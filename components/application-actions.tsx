"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useFinance } from "@/lib/finance-context"
import { formatMoney } from "@/lib/format"
import {
  amountsMatchExpense,
  buildAccrualDraft,
  canSubmitAccrual,
  getAccrualRuleDescription,
  getNextPendingPeriod,
  sumScheduleAmount,
} from "@/lib/accrual"
import type { AccrualScheduleItem, ExpenseApplication } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function ApplicationActions({
  application,
}: {
  application: ExpenseApplication
  variant?: "list" | "detail"
}) {
  const { submitAccrualPost } = useFinance()
  const [postOpen, setPostOpen] = useState(false)
  const [draft, setDraft] = useState<AccrualScheduleItem[]>([])

  const canPost = canSubmitAccrual(application)
  const nextPending = getNextPendingPeriod(draft.length > 0 ? draft : application.accrualSchedule)
  const draftTotal = sumScheduleAmount(draft)
  const amountMatched = amountsMatchExpense(draftTotal, application.expenseAmount)

  useEffect(() => {
    if (postOpen) {
      setDraft(buildAccrualDraft(application))
    }
  }, [postOpen, application])

  const actionBtnClass = "h-7 px-2 text-xs text-primary"

  function updateDraftAmount(id: string, value: string) {
    const amount = Number(value)
    if (Number.isNaN(amount)) return
    setDraft((prev) =>
      prev.map((item) => (item.id === id ? { ...item, amount } : item)),
    )
  }

  function handleSubmit() {
    if (!amountMatched) return
    submitAccrualPost(application.id, draft)
    setPostOpen(false)
  }

  return (
    <div
      className="flex items-center justify-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        size="sm"
        variant="link"
        className={actionBtnClass}
        disabled={!canPost}
        onClick={() => setPostOpen(true)}
      >
        提交过账
      </Button>

      <Dialog open={postOpen} onOpenChange={setPostOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>提交过账</DialogTitle>
            <p className="text-sm text-muted-foreground">
              申请单 {application.applyNo} · 费用金额 {formatMoney(application.expenseAmount)}
            </p>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <div className="rounded-md border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
              {getAccrualRuleDescription(application)}
              {nextPending && (
                <span className="mt-1 block text-foreground">
                  本次将过账：
                  <span className="font-medium">{nextPending.periodLabel}</span>
                </span>
              )}
            </div>

            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>计提期间</TableHead>
                    <TableHead>计提金额</TableHead>
                    <TableHead>状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {draft.map((item) => {
                    const isCurrent = nextPending?.id === item.id
                    const isPosted = item.status === "已计提"
                    return (
                      <TableRow
                        key={item.id}
                        className={cn(isCurrent && "bg-sky-50/60")}
                      >
                        <TableCell className="whitespace-nowrap font-medium">
                          {item.periodLabel}
                          {isCurrent && (
                            <Badge className="ml-2 h-5 text-[10px]">本期</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {isPosted ? (
                            <span className="font-mono tabular-nums">
                              {formatMoney(item.amount)}
                            </span>
                          ) : (
                            <Input
                              type="number"
                              className="h-8 w-36 font-mono tabular-nums"
                              value={item.amount}
                              onChange={(e) => updateDraftAmount(item.id, e.target.value)}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-normal",
                              isPosted
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-amber-200 bg-amber-50 text-amber-700",
                            )}
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-4 py-2 text-sm">
                <span>
                  计划合计：
                  <span className="ml-1 font-mono font-medium tabular-nums">
                    {formatMoney(draftTotal)}
                  </span>
                </span>
                <span className="text-muted-foreground">
                  费用金额：{formatMoney(application.expenseAmount)}
                </span>
              </div>
            </div>

            {!amountMatched && (
              <p className="text-sm text-destructive">
                计提金额合计 {formatMoney(draftTotal)} 与费用金额{" "}
                {formatMoney(application.expenseAmount)} 不一致，请调整后再提交
              </p>
            )}
          </div>

          <DialogFooter className="shrink-0 border-t pt-4">
            <Button variant="outline" onClick={() => setPostOpen(false)}>
              取消
            </Button>
            <Button disabled={!amountMatched || draft.length === 0} onClick={handleSubmit}>
              确认并下推金蝶
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
