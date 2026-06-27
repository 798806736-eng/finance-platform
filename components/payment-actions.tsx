"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Building2, CreditCard } from "lucide-react"
import { useFinance } from "@/lib/finance-context"
import { paymentSubjects } from "@/lib/mock-data"
import { CURRENT_USER } from "@/lib/current-user"
import { canUserActOnPayment } from "@/lib/approval"
import type { ExpensePayment } from "@/lib/types"

function resolveSubject(payAccount: string) {
  const matched = paymentSubjects.find((s) => payAccount.includes(s.subject.slice(0, 4)))
  return matched?.subject ?? paymentSubjects[0].subject
}

export function PaymentActions({
  payment,
  size = "default",
}: {
  payment: ExpensePayment
  size?: "default" | "sm"
}) {
  const { approvePayment, rejectPayment, updatePayAccount } = useFinance()
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [reason, setReason] = useState("")

  const defaultSubject = resolveSubject(payment.payAccount)
  const [subject, setSubject] = useState(defaultSubject)
  const [account, setAccount] = useState(
    paymentSubjects.find((s) => s.subject === defaultSubject)?.accounts[0] ?? "",
  )

  const subjectAccounts =
    paymentSubjects.find((s) => s.subject === subject)?.accounts ?? []

  const canAct = canUserActOnPayment(CURRENT_USER, payment)
  const isCashierStage = payment.approvalStage === "待出纳审批"

  if (payment.status !== "审核中") {
    return <span className="text-xs text-muted-foreground">无可执行操作</span>
  }

  if (!canAct) {
    return <span className="text-xs text-muted-foreground">无可执行操作</span>
  }

  function openAccountDialog() {
    const s = resolveSubject(payment.payAccount)
    setSubject(s)
    setAccount(paymentSubjects.find((x) => x.subject === s)?.accounts[0] ?? "")
    setAccountOpen(true)
  }

  function handleSubjectChange(value: string | null) {
    const next = value ?? paymentSubjects[0].subject
    setSubject(next)
    setAccount(paymentSubjects.find((s) => s.subject === next)?.accounts[0] ?? "")
  }

  const actionBtnClass = "h-7 px-2 text-xs text-primary"

  return (
    <div className="flex items-center justify-center gap-1">
      <Button
        size="sm"
        variant="link"
        className={actionBtnClass}
        onClick={() => setApproveOpen(true)}
      >
        通过
      </Button>
      <Button
        size="sm"
        variant="link"
        className={actionBtnClass}
        onClick={() => setRejectOpen(true)}
      >
        驳回
      </Button>
      <Button
        size="sm"
        variant="link"
        className={actionBtnClass}
        onClick={openAccountDialog}
      >
        修改付款账号
      </Button>

      {/* 通过确认 */}
      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>通过付款单 {payment.paymentNo}</DialogTitle>
            <DialogDescription>
              {isCashierStage
                ? "确认通过此付款单？通过后将提交至财务经理进行二级审批。"
                : "确认通过此付款单？通过后单据将完成审批并进入付款执行。"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveOpen(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                approvePayment(payment.id)
                setApproveOpen(false)
              }}
            >
              确认通过
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 驳回 */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>驳回付款单 {payment.paymentNo}</DialogTitle>
            <DialogDescription>驳回后单据将关闭，请填写驳回原因。</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">驳回原因</Label>
            <Textarea
              id="reject-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="请输入驳回原因，如：收款账号信息有误，请补充联行号"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              取消
            </Button>
            <Button
              variant="destructive"
              disabled={!reason.trim()}
              onClick={() => {
                rejectPayment(payment.id, reason.trim())
                setRejectOpen(false)
                setReason("")
              }}
            >
              确认驳回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 修改付款账号 */}
      <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>修改付款账号</DialogTitle>
            <DialogDescription>
              付款单 {payment.paymentNo} · 选择支付主体后，系统按后台配置带出对应银行账号，可手动调整。
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <span className="text-muted-foreground">当前付款账号：</span>
              <span className="font-medium">{payment.payAccount}</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pay-subject">支付主体</Label>
              <Select value={subject} onValueChange={handleSubjectChange}>
                <SelectTrigger id="pay-subject" className="w-full">
                  <span className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="请选择支付主体" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {paymentSubjects.map((s) => (
                    <SelectItem key={s.subject} value={s.subject}>
                      {s.subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pay-account">银行账号</Label>
              <Select value={account} onValueChange={(v) => setAccount(v ?? "")}>
                <SelectTrigger id="pay-account" className="w-full">
                  <span className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="请选择银行账号" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {subjectAccounts.map((acc) => (
                    <SelectItem key={acc} value={acc}>
                      {acc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                银行账号来源于「基础资料 · 公司银行账号」后台配置。
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAccountOpen(false)}>
              取消
            </Button>
            <Button
              disabled={!account}
              onClick={() => {
                updatePayAccount(payment.id, `${subject} · ${account}`)
                setAccountOpen(false)
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
