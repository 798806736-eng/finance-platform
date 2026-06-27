"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatMoney } from "@/lib/format"
import {
  getAdjustableDocuments,
  getDocReversibleAmount,
  getSupplementPeriodOptions,
} from "@/lib/accrual"
import {
  resolveAdjustmentMode,
  getAdjustmentModeDescription,
  isPeriodClosed,
  formatPeriodLabel,
} from "@/lib/period-close"
import type { AccrualAdjustmentType, ExpenseApplication } from "@/lib/types"
import { cn } from "@/lib/utils"
import type { AccrualAdjustmentInput } from "@/lib/finance-context"

const ADJUST_TYPES: AccrualAdjustmentType[] = ["差异红冲", "全额红冲", "补提计提"]

export function AccrualAdjustmentDialog({
  application,
  open,
  onOpenChange,
  onSubmit,
}: {
  application: ExpenseApplication
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: AccrualAdjustmentInput) => void
}) {
  const [adjustType, setAdjustType] = useState<AccrualAdjustmentType>("差异红冲")
  const [sourceDocId, setSourceDocId] = useState("")
  const [amount, setAmount] = useState(0)
  const [supplementPeriod, setSupplementPeriod] = useState("")
  const [reason, setReason] = useState("")
  const [confirmOpen, setConfirmOpen] = useState(false)

  const adjustableDocs = useMemo(
    () => getAdjustableDocuments(application),
    [application],
  )

  const supplementPeriods = useMemo(
    () => getSupplementPeriodOptions(application),
    [application],
  )

  const selectedDoc = adjustableDocs.find((d) => d.id === sourceDocId)
  const maxReverse = selectedDoc
    ? getDocReversibleAmount(selectedDoc, application)
    : 0

  const targetPeriod = useMemo(() => {
    if (adjustType === "补提计提") return supplementPeriod
    if (!selectedDoc) return ""
    const item = application.accrualSchedule.find((s) => s.id === selectedDoc.scheduleItemId)
    return item?.period ?? selectedDoc.accountingPeriod
  }, [adjustType, supplementPeriod, selectedDoc, application.accrualSchedule])

  const effectiveAmount =
    adjustType === "全额红冲" ? maxReverse : adjustType === "补提计提" ? amount : amount

  const mode = targetPeriod
    ? resolveAdjustmentMode(
        application.companyShortName,
        targetPeriod,
        adjustType === "补提计提",
      )
    : "当期红冲"

  const closedPeriods =
    targetPeriod && isPeriodClosed(application.companyShortName, targetPeriod)
      ? [targetPeriod]
      : []

  const modeDescription = targetPeriod
    ? getAdjustmentModeDescription(mode, application.applyNo, closedPeriods)
    : ""

  const canProceed =
    reason.trim().length > 0 &&
    ((adjustType === "补提计提" && supplementPeriod && effectiveAmount > 0) ||
      ((adjustType === "差异红冲" || adjustType === "全额红冲") &&
        sourceDocId &&
        effectiveAmount > 0))

  useEffect(() => {
    if (open) {
      setAdjustType("差异红冲")
      setSourceDocId(adjustableDocs[0]?.id ?? "")
      setAmount(0)
      setSupplementPeriod(supplementPeriods[0] ?? "")
      setReason("")
      setConfirmOpen(false)
    }
  }, [open, adjustableDocs, supplementPeriods])

  useEffect(() => {
    if (adjustType === "全额红冲" && selectedDoc) {
      setAmount(maxReverse)
    }
  }, [adjustType, selectedDoc, maxReverse])

  function handleConfirm() {
    onSubmit({
      type: adjustType,
      reason: reason.trim(),
      sourceDocId: adjustType !== "补提计提" ? sourceDocId : undefined,
      amount: effectiveAmount,
      supplementPeriod: adjustType === "补提计提" ? supplementPeriod : undefined,
    })
    setConfirmOpen(false)
    onOpenChange(false)
  }

  return (
    <>
      <Dialog open={open && !confirmOpen} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>计提调整</DialogTitle>
            <p className="text-sm text-muted-foreground">
              申请单 {application.applyNo} · 当前费用 {formatMoney(application.expenseAmount)}
              {application.originalExpenseAmount !== application.expenseAmount && (
                <span className="ml-1">
                  （原始 {formatMoney(application.originalExpenseAmount)}）
                </span>
              )}
            </p>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <div className="space-y-2">
              <Label>调整类型</Label>
              <div className="flex flex-wrap gap-2">
                {ADJUST_TYPES.map((type) => (
                  <Button
                    key={type}
                    type="button"
                    size="sm"
                    variant={adjustType === type ? "default" : "outline"}
                    onClick={() => setAdjustType(type)}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            {adjustType !== "补提计提" ? (
              <>
                <div className="space-y-2">
                  <Label>选择计提单</Label>
                  <Select value={sourceDocId} onValueChange={(v) => setSourceDocId(v ?? "")}>
                    <SelectTrigger>
                      <SelectValue placeholder="请选择已过账计提单" />
                    </SelectTrigger>
                    <SelectContent>
                      {adjustableDocs.map((doc) => (
                        <SelectItem key={doc.id} value={doc.id}>
                          {doc.accrualDocNo} · {formatPeriodLabel(doc.accountingPeriod)} ·{" "}
                          {formatMoney(doc.amount)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedDoc && (
                  <div className="overflow-x-auto rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>计提单号</TableHead>
                          <TableHead>会计期间</TableHead>
                          <TableHead>计提金额</TableHead>
                          <TableHead>可冲销</TableHead>
                          <TableHead>关账</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-mono text-xs">
                            {selectedDoc.accrualDocNo}
                          </TableCell>
                          <TableCell>{formatPeriodLabel(selectedDoc.accountingPeriod)}</TableCell>
                          <TableCell className="font-mono tabular-nums">
                            {formatMoney(selectedDoc.amount)}
                          </TableCell>
                          <TableCell>
                            {adjustType === "全额红冲" ? (
                              <span className="font-mono tabular-nums">
                                {formatMoney(maxReverse)}
                              </span>
                            ) : (
                              <Input
                                type="number"
                                className="h-8 w-28 font-mono tabular-nums"
                                min={0}
                                max={maxReverse}
                                value={amount}
                                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                              />
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {isPeriodClosed(
                              application.companyShortName,
                              targetPeriod,
                            )
                              ? "已关账"
                              : "未关账"}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                )}
              </>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>补提期间</Label>
                  <Select value={supplementPeriod} onValueChange={(v) => setSupplementPeriod(v ?? "")}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择补提期间" />
                    </SelectTrigger>
                    <SelectContent>
                      {supplementPeriods.map((p) => (
                        <SelectItem key={p} value={p}>
                          {formatPeriodLabel(p)}
                          {isPeriodClosed(application.companyShortName, p) ? "（已关账）" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>补提金额</Label>
                  <Input
                    type="number"
                    className="font-mono tabular-nums"
                    min={0}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="adjust-reason">调整原因（必填）</Label>
              <Textarea
                id="adjust-reason"
                placeholder="请填写调整原因"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
              />
            </div>

            {targetPeriod && effectiveAmount > 0 && (
              <div
                className={cn(
                  "rounded-md border px-4 py-3 text-sm",
                  mode === "次月负数单" || mode === "次月补提单"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-sky-200 bg-sky-50 text-sky-900",
                )}
              >
                <p className="font-medium">处理方式：{mode}</p>
                <p className="mt-1">{modeDescription}</p>
                <p className="mt-1 text-muted-foreground">
                  {adjustType === "补提计提" ? "补提" : "冲销"}金额：
                  {formatMoney(effectiveAmount)}
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="shrink-0 border-t pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button disabled={!canProceed} onClick={() => setConfirmOpen(true)}>
              下一步确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认计提调整</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p>
              类型：<span className="font-medium">{adjustType}</span>
            </p>
            <p>
              原因：<span className="font-medium">{reason}</span>
            </p>
            <p>
              处理方式：<span className="font-medium">{mode}</span>
            </p>
            <p className="text-muted-foreground">{modeDescription}</p>
            <p>
              调整金额：
              <span className="font-mono font-medium">{formatMoney(effectiveAmount)}</span>
            </p>
            {adjustType !== "补提计提" && (
              <p>
                费用金额变更：
                <span className="font-mono">{formatMoney(application.expenseAmount)}</span>
                {" → "}
                <span className="font-mono font-medium">
                  {formatMoney(application.expenseAmount - effectiveAmount)}
                </span>
              </p>
            )}
            {adjustType === "补提计提" && (
              <p>
                费用金额变更：
                <span className="font-mono">{formatMoney(application.expenseAmount)}</span>
                {" → "}
                <span className="font-mono font-medium">
                  {formatMoney(application.expenseAmount + effectiveAmount)}
                </span>
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              返回修改
            </Button>
            <Button onClick={handleConfirm}>确认并下推金蝶</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
