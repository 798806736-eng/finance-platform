import type { ExpensePayment, PaymentApprovalStage, ApprovalRole } from "./types"
import type { CurrentUser } from "./current-user"

export function stageRequiredRole(stage: PaymentApprovalStage): ApprovalRole {
  return stage === "待出纳审批" ? "出纳" : "财务经理"
}

export function canUserActOnPayment(user: CurrentUser, payment: ExpensePayment): boolean {
  if (payment.status !== "审核中" || !payment.approvalStage) return false
  return user.role === stageRequiredRole(payment.approvalStage)
}

export function isPendingForUser(user: CurrentUser, payment: ExpensePayment): boolean {
  return canUserActOnPayment(user, payment)
}
