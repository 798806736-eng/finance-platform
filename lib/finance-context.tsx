"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import type {
  ExpenseApplication,
  ExpensePayment,
  ExpenseReimbursement,
  Notification,
  ApprovalLog,
  OperationLog,
  AccrualScheduleItem,
  AccrualDocument,
  AccrualAdjustment,
  AccrualAdjustmentType,
} from "./types"
import {
  applications as initialApplications,
  payments as initialPayments,
  reimbursements as initialReimbursements,
  notifications as initialNotifications,
} from "./mock-data"
import { CURRENT_USER } from "./current-user"
import { canUserActOnPayment } from "./approval"
import { formatDateTime } from "./format"
import {
  mergeAccrualDraft,
  resolveAccrualPostStatus,
  resolveAccrualRule,
  sumPostedAmount,
  getDocReversibleAmount,
  getScheduleNetAmount,
} from "./accrual"
import {
  resolveAdjustmentMode,
  getNextOpenPeriod,
  getAdjustmentModeDescription,
  isPeriodClosed,
} from "./period-close"

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function createApprovalLog(
  action: ApprovalLog["action"],
  remark?: string,
): ApprovalLog {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    approver: CURRENT_USER.name,
    role: CURRENT_USER.role,
    time: formatDateTime(),
    action,
    remark,
  }
}

function createOperationLog(action: string, remark?: string): OperationLog {
  return {
    id: `op-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    operator: CURRENT_USER.name,
    time: formatDateTime(),
    action,
    remark,
  }
}

function genAccrualDocNo(): string {
  return `JT202606${String(Math.floor(Math.random() * 9000 + 1000))}`
}

function genVoucherNo(): string {
  return `JZ-2026-06-${Math.floor(Math.random() * 900 + 100)}`
}

function genKingdeeBizNo(): string {
  return `TZ202606${String(Math.floor(Math.random() * 9000 + 1000))}`
}

export interface AccrualAdjustmentInput {
  type: AccrualAdjustmentType
  reason: string
  sourceDocId?: string
  amount: number
  supplementPeriod?: string
}

interface FinanceContextValue {
  applications: ExpenseApplication[]
  payments: ExpensePayment[]
  reimbursements: ExpenseReimbursement[]
  notifications: Notification[]
  submitAccrualPost: (id: string, draft: AccrualScheduleItem[]) => void
  submitAccrualAdjustment: (id: string, input: AccrualAdjustmentInput) => void
  approvePayment: (id: string) => void
  rejectPayment: (id: string, reason: string) => void
  updatePayAccount: (id: string, account: string) => void
  pushReimbursement: (id: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

const FinanceContext = createContext<FinanceContextValue | null>(null)

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState(initialApplications)
  const [payments, setPayments] = useState(initialPayments)
  const [reimbursements, setReimbursements] = useState(initialReimbursements)
  const [notifications, setNotifications] = useState(initialNotifications)

  const completeDocPush = useCallback((appId: string, docId: string) => {
    setTimeout(() => {
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== appId) return a
          const accrualDocuments = a.accrualDocuments.map((d) =>
            d.id === docId && d.pushStatus === "下推中"
              ? {
                  ...d,
                  pushStatus: "下推成功" as const,
                  voucherNo: genVoucherNo(),
                  voucherStatus: "已提交" as const,
                }
              : d,
          )
          return {
            ...a,
            accrualDocuments,
            accrualStatus: resolveAccrualPostStatus({ ...a, accrualDocuments }),
          }
        }),
      )
    }, 2000)
  }, [])

  const submitAccrualPost = useCallback(
    (id: string, draft: AccrualScheduleItem[]) => {
      let newDocId = ""
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== id) return a

          const mergedSchedule = mergeAccrualDraft(a, draft)
          const pendingIndex = mergedSchedule.findIndex((item) => item.status === "未计提")
          if (pendingIndex < 0) return a

          const postedAt = formatDateTime()
          const postedBy = CURRENT_USER.name
          const pendingItem = mergedSchedule[pendingIndex]
          newDocId = `doc-${Date.now()}`

          const newDoc: AccrualDocument = {
            id: newDocId,
            accrualDocNo: genAccrualDocNo(),
            operationType: "计提",
            scheduleItemId: pendingItem.id,
            accountingPeriod: pendingItem.period,
            amount: pendingItem.amount,
            docStatus: "已审核",
            pushStatus: "下推中",
            reversalStatus: "未冲销",
            pushedAt: postedAt,
            pushedBy: postedBy,
          }

          const updatedSchedule = mergedSchedule.map((item, i) =>
            i === pendingIndex
              ? { ...item, status: "已计提" as const, postedAt, postedBy }
              : item,
          )

          const accrualDocuments = [...a.accrualDocuments, newDoc]
          const postedSum = sumPostedAmount({ ...a, accrualSchedule: updatedSchedule, accrualDocuments })
          const next = {
            ...a,
            accrualRule: a.accrualRule ?? resolveAccrualRule(a),
            accrualSchedule: updatedSchedule,
            accrualDocuments,
            accrualAmount: postedSum,
            accrualError: undefined,
            accrualStatus: resolveAccrualPostStatus({
              ...a,
              accrualSchedule: updatedSchedule,
              accrualDocuments,
              expenseAmount: postedSum,
            }),
            operationLogs: [
              ...a.operationLogs,
              createOperationLog(
                "提交过账",
                `过账期间 ${pendingItem.periodLabel}，计提单 ${newDoc.accrualDocNo}，下推中待回写凭证`,
              ),
            ],
          }
          return next
        }),
      )
      if (newDocId) completeDocPush(id, newDocId)
    },
    [completeDocPush],
  )

  const submitAccrualAdjustment = useCallback(
    (id: string, input: AccrualAdjustmentInput) => {
      let newDocId = ""
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== id) return a
          if (input.amount <= 0 && input.type !== "全额红冲") return a

          const expenseBefore = a.expenseAmount
          let amount = input.amount
          let operationType: AccrualDocument["operationType"] = "红字冲销"
          let sourceDoc: AccrualDocument | undefined
          let scheduleItemId = input.supplementPeriod
            ? a.accrualSchedule.find((s) => s.period === input.supplementPeriod)?.id ??
              `accrual-${a.id}-sup-${input.supplementPeriod}`
            : undefined
          let targetPeriod = input.supplementPeriod ?? ""

          if (input.type === "补提计提") {
            operationType = "补提计提"
            if (!input.supplementPeriod) return a
            targetPeriod = input.supplementPeriod
            if (!scheduleItemId) {
              scheduleItemId = `accrual-${a.id}-sup-${targetPeriod.replace("-", "")}`
            }
          } else {
            if (!input.sourceDocId) return a
            sourceDoc = a.accrualDocuments.find((d) => d.id === input.sourceDocId)
            if (!sourceDoc) return a
            scheduleItemId = sourceDoc.scheduleItemId
            const scheduleItem = a.accrualSchedule.find((s) => s.id === scheduleItemId)
            targetPeriod = scheduleItem?.period ?? sourceDoc.accountingPeriod
            if (input.type === "全额红冲") {
              amount = getDocReversibleAmount(sourceDoc, a)
            }
            if (amount <= 0) return a
            amount = -amount
          }

          const isSupplement = input.type === "补提计提"
          const mode = resolveAdjustmentMode(a.companyShortName, targetPeriod, isSupplement)
          const accountingPeriod =
            mode === "次月负数单" || mode === "次月补提单"
              ? getNextOpenPeriod(a.companyShortName, targetPeriod)
              : targetPeriod
          const closedPeriods = isPeriodClosed(a.companyShortName, targetPeriod)
            ? [targetPeriod]
            : []

          const adjustmentId = `adj-${Date.now()}`
          const adjustmentDocNo =
            mode === "次月负数单" || mode === "次月补提单" ? genKingdeeBizNo() : undefined
          const postedAt = formatDateTime()
          const postedBy = CURRENT_USER.name
          newDocId = `doc-${Date.now()}`

          const newDoc: AccrualDocument = {
            id: newDocId,
            accrualDocNo: genAccrualDocNo(),
            operationType,
            scheduleItemId: scheduleItemId!,
            accountingPeriod,
            amount,
            docStatus: "已审核",
            pushStatus: "下推中",
            reversalStatus: "未冲销",
            relatedDocNo: sourceDoc?.accrualDocNo,
            kingdeeBizNo: adjustmentDocNo,
            pushedAt: postedAt,
            pushedBy: postedBy,
            reason: input.reason,
            adjustmentId,
          }

          let accrualDocuments = [...a.accrualDocuments, newDoc]
          if (sourceDoc && !isSupplement) {
            const scheduleItem = a.accrualSchedule.find((s) => s.id === sourceDoc!.scheduleItemId)
            if (scheduleItem) {
              const netAfter = getScheduleNetAmount(scheduleItem, accrualDocuments)
              accrualDocuments = accrualDocuments.map((d) => {
                if (d.id !== sourceDoc!.id) return d
                if (Math.abs(netAfter) < 0.01 || input.type === "全额红冲") {
                  return {
                    ...d,
                    reversalStatus: "已冲销" as const,
                    reversalDocNo: newDoc.accrualDocNo,
                  }
                }
                return {
                  ...d,
                  reversalStatus: "部分冲销" as const,
                  reversalDocNo: newDoc.accrualDocNo,
                }
              })
            }
          }

          const expenseAfter = round2(expenseBefore + amount)
          const adjustment: AccrualAdjustment = {
            id: adjustmentId,
            applyId: id,
            type: input.type,
            reason: input.reason,
            mode,
            sourceDocId: sourceDoc?.id,
            sourceDocNo: sourceDoc?.accrualDocNo,
            resultDocNo: newDoc.accrualDocNo,
            targetScheduleItemId: scheduleItemId,
            targetPeriod,
            amount: Math.abs(amount),
            expenseAmountBefore: expenseBefore,
            expenseAmountAfter: expenseAfter,
            status: "成功",
            resultDocIds: [newDoc.id],
            adjustmentDocNo,
            createdAt: postedAt,
            createdBy: postedBy,
          }

          const modeDesc = getAdjustmentModeDescription(mode, a.applyNo, closedPeriods)
          return {
            ...a,
            accrualDocuments,
            accrualAdjustments: [...a.accrualAdjustments, adjustment],
            expenseAmount: expenseAfter,
            accrualAmount: expenseAfter,
            accrualStatus: resolveAccrualPostStatus({
              ...a,
              accrualDocuments,
              expenseAmount: expenseAfter,
              accrualAmount: expenseAfter,
            }),
            accrualError: undefined,
            operationLogs: [
              ...a.operationLogs,
              createOperationLog(
                "计提调整",
                `${input.type}：${input.reason}。${modeDesc} 计提单 ${newDoc.accrualDocNo}`,
              ),
            ],
          }
        }),
      )
      if (newDocId) completeDocPush(id, newDocId)
    },
    [completeDocPush],
  )

  const approvePayment = useCallback((id: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id || !canUserActOnPayment(CURRENT_USER, p)) return p
        const log = createApprovalLog("通过")
        if (p.approvalStage === "待出纳审批") {
          return {
            ...p,
            approvalStage: "待财务经理审批" as const,
            approvalLogs: [...p.approvalLogs, log],
          }
        }
        if (p.approvalStage === "待财务经理审批") {
          return {
            ...p,
            status: "已完成" as const,
            approvalStage: undefined,
            pushStatus: "下推成功" as const,
            voucherStatus: "已提交" as const,
            approvalLogs: [...p.approvalLogs, log],
          }
        }
        return p
      }),
    )
  }, [])

  const rejectPayment = useCallback((id: string, reason: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id || !canUserActOnPayment(CURRENT_USER, p)) return p
        const log = createApprovalLog("驳回", reason)
        return {
          ...p,
          status: "已关闭" as const,
          approvalStage: undefined,
          approvalLogs: [...p.approvalLogs, log],
        }
      }),
    )
  }, [])

  const updatePayAccount = useCallback((id: string, account: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id || !canUserActOnPayment(CURRENT_USER, p)) return p
        const log = createApprovalLog("修改付款账号", `修改为：${account}`)
        return { ...p, payAccount: account, approvalLogs: [...p.approvalLogs, log] }
      }),
    )
  }, [])

  const pushReimbursement = useCallback((id: string) => {
    setReimbursements((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              pushStatus: "下推成功",
              pushError: undefined,
              voucherStatus: "已提交",
              voucherNo: r.voucherNo || genVoucherNo(),
            }
          : r,
      ),
    )
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  return (
    <FinanceContext.Provider
      value={{
        applications,
        payments,
        reimbursements,
        notifications,
        submitAccrualPost,
        submitAccrualAdjustment,
        approvePayment,
        rejectPayment,
        updatePayAccount,
        pushReimbursement,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider")
  return ctx
}
