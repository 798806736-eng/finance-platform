import type {
  AccrualScheduleItem,
  AccrualRuleType,
  AccrualPostStatus,
  AccrualDocument,
  ExpenseApplication,
} from "./types"

const ACCRUAL_THRESHOLD = 20000

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function formatPeriodLabel(period: string): string {
  const [year, month] = period.split("-")
  return `${year}年${month}月`
}

function parseDate(date: string): Date {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function getMonthsBetween(startDate: string, endDate: string): string[] {
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  const months: string[] = []
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1)
  const endMonth = new Date(end.getFullYear(), end.getMonth(), 1)

  while (cursor <= endMonth) {
    const y = cursor.getFullYear()
    const m = String(cursor.getMonth() + 1).padStart(2, "0")
    months.push(`${y}-${m}`)
    cursor.setMonth(cursor.getMonth() + 1)
  }

  return months
}

function currentPeriodFromDate(dateStr: string): string {
  const d = parseDate(dateStr)
  const m = String(d.getMonth() + 1).padStart(2, "0")
  return `${d.getFullYear()}-${m}`
}

export function getRuleBaseAmount(app: ExpenseApplication): number {
  return app.originalExpenseAmount ?? app.expenseAmount
}

export function resolveAccrualRule(app: ExpenseApplication): AccrualRuleType {
  return getRuleBaseAmount(app) <= ACCRUAL_THRESHOLD ? "全额当月" : "按月分摊"
}

export function buildAccrualSchedule(app: ExpenseApplication): AccrualScheduleItem[] {
  const total = round2(app.expenseAmount)
  const rule = resolveAccrualRule(app)

  if (rule === "全额当月") {
    const period = currentPeriodFromDate(app.createdDate)
    return [
      {
        id: `accrual-${app.id}-1`,
        period,
        periodLabel: formatPeriodLabel(period),
        amount: total,
        status: "未计提",
      },
    ]
  }

  const months = getMonthsBetween(app.startDate, app.endDate)
  if (months.length === 0) {
    const period = currentPeriodFromDate(app.createdDate)
    return [
      {
        id: `accrual-${app.id}-1`,
        period,
        periodLabel: formatPeriodLabel(period),
        amount: total,
        status: "未计提",
      },
    ]
  }

  const n = months.length
  const baseAmount = Math.floor((total / n) * 100) / 100
  const lastAmount = round2(total - baseAmount * (n - 1))

  return months.map((period, i) => ({
    id: `accrual-${app.id}-${i + 1}`,
    period,
    periodLabel: formatPeriodLabel(period),
    amount: i === n - 1 ? lastAmount : baseAmount,
    status: "未计提" as const,
  }))
}

export function sumScheduleAmount(schedule: AccrualScheduleItem[]): number {
  return round2(schedule.reduce((s, item) => s + item.amount, 0))
}

export function amountsMatchExpense(total: number, expenseAmount: number): boolean {
  return Math.abs(round2(total) - round2(expenseAmount)) < 0.01
}

export function getDocsForSchedule(
  docs: AccrualDocument[],
  scheduleItemId: string,
): AccrualDocument[] {
  return docs.filter(
    (d) => d.scheduleItemId === scheduleItemId && d.pushStatus !== "下推失败",
  )
}

export function getScheduleNetAmount(
  scheduleItem: AccrualScheduleItem,
  docs: AccrualDocument[],
): number {
  const related = getDocsForSchedule(docs, scheduleItem.id)
  if (related.length === 0) {
    return scheduleItem.status === "已计提" ? scheduleItem.amount : 0
  }
  return round2(related.reduce((s, d) => s + d.amount, 0))
}

export function sumTotalNetAccrual(app: ExpenseApplication): number {
  return round2(
    app.accrualSchedule.reduce(
      (s, item) => s + getScheduleNetAmount(item, app.accrualDocuments),
      0,
    ),
  )
}

export function resolveAccrualPostStatus(app: ExpenseApplication): AccrualPostStatus {
  const { accrualSchedule: schedule, accrualDocuments: docs, expenseAmount } = app
  if (schedule.length === 0 && docs.length === 0) return "未计提"

  const netTotal = sumTotalNetAccrual(app)
  if (Math.abs(netTotal) < 0.01) return "未计提"

  const hasPosted = schedule.some((item) => item.status === "已计提")
  if (!hasPosted) return "未计提"

  const allPosted = schedule.every((item) => item.status === "已计提")
  if (allPosted && Math.abs(netTotal - expenseAmount) < 0.01) return "已完成计提"
  return "部分计提"
}

export function mergeAccrualDraft(
  app: ExpenseApplication,
  draft: AccrualScheduleItem[],
): AccrualScheduleItem[] {
  return draft.map((item) => {
    const existing = app.accrualSchedule.find((e) => e.id === item.id)
    if (existing?.status === "已计提") return existing
    return { ...item, status: "未计提" as const }
  })
}

export function buildAccrualDraft(app: ExpenseApplication): AccrualScheduleItem[] {
  if (app.accrualSchedule.length > 0) {
    return app.accrualSchedule.map((item) => ({ ...item }))
  }
  return buildAccrualSchedule(app)
}

export function getNextPendingPeriod(
  schedule: AccrualScheduleItem[],
): AccrualScheduleItem | undefined {
  return schedule.find((item) => item.status === "未计提")
}

export function sumPostedAmount(app: ExpenseApplication): number {
  return sumTotalNetAccrual(app)
}

export function isAccrualScheduleComplete(schedule: AccrualScheduleItem[]): boolean {
  return schedule.length > 0 && schedule.every((item) => item.status === "已计提")
}

export function canSubmitAccrual(app: ExpenseApplication): boolean {
  if (app.oaStatus === "已关闭") return false
  if (app.accrualStatus === "计提失败") return true
  if (isAccrualScheduleComplete(app.accrualSchedule)) {
    return Math.abs(sumTotalNetAccrual(app) - app.expenseAmount) > 0.01
  }
  return (
    app.accrualSchedule.some((item) => item.status === "未计提") ||
    app.accrualSchedule.length === 0
  )
}

export function getAdjustableDocuments(app: ExpenseApplication): AccrualDocument[] {
  return app.accrualDocuments.filter(
    (d) =>
      d.operationType === "计提" &&
      d.pushStatus === "下推成功" &&
      d.reversalStatus !== "已冲销" &&
      d.amount > 0,
  )
}

export function canAdjustAccrual(app: ExpenseApplication): boolean {
  if (app.oaStatus === "已关闭") return false
  return getAdjustableDocuments(app).length > 0
}

export function getDocReversibleAmount(doc: AccrualDocument, app: ExpenseApplication): number {
  const item = app.accrualSchedule.find((s) => s.id === doc.scheduleItemId)
  if (!item) return doc.amount
  return Math.min(doc.amount, getScheduleNetAmount(item, app.accrualDocuments))
}

export function getAccrualRuleDescription(app: ExpenseApplication): string {
  const rule = resolveAccrualRule(app)
  if (rule === "全额当月") {
    return `费用金额 ≤ ¥${ACCRUAL_THRESHOLD.toLocaleString("zh-CN")}，按当月全额计提`
  }
  const months = getMonthsBetween(app.startDate, app.endDate)
  return `费用金额 > ¥${ACCRUAL_THRESHOLD.toLocaleString("zh-CN")}，按 ${app.startDate} 至 ${app.endDate} 共 ${months.length} 个自然月均摊计提（尾差放最后一月）`
}

export function getSupplementPeriodOptions(app: ExpenseApplication): string[] {
  const fromSchedule = app.accrualSchedule.map((s) => s.period)
  const fromDocs = app.accrualDocuments.map((d) => d.accountingPeriod)
  return [...new Set([...fromSchedule, ...fromDocs, currentPeriodFromDate(app.createdDate)])]
}
