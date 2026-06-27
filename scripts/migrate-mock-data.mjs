import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const filePath = path.join(__dirname, "../lib/mock-data.ts")
let content = fs.readFileSync(filePath, "utf8")

// Only transform applications section (before export const payments)
const appsEnd = content.indexOf("export const payments")
const appsPart = content.slice(0, appsEnd)
const restPart = content.slice(appsEnd)

let apps = appsPart
  .replace(/\bstatus:/g, "oaStatus:")
  .replace(/voucherNo: "[^"]*",\n/g, "")
  .replace(/voucherNo: "",\n/g, "")
  .replace(/voucherStatus: "[^"]*",\n/g, "")
  .replace(/        voucherNo: "JZ[^"]*",\n/g, "")
  .replace(/        postedAt:/g, "        postedAt:")
  .replace(/        voucherNo: "JZ[^"]*",\n        postedAt:/g, "        postedAt:")

// Remove voucherNo from accrual schedule items
apps = apps.replace(
  /        voucherNo: "JZ[^"]*",\n        postedAt:/g,
  "        postedAt:",
)

// Update buildApplication
apps = apps.replace(
  /function buildApplication\([\s\S]*?\): ExpenseApplication \{[\s\S]*?return \{/,
  `function buildApplication(
  base: Omit<
    ExpenseApplication,
    | "amountExclTax"
    | "taxAmount"
    | "expenseAmount"
    | "details"
    | "operationLogs"
    | "accrualSchedule"
  > & {
    details: ApplicationDetail[]
    operationLogs?: ExpenseApplication["operationLogs"]
    accrualSchedule?: ExpenseApplication["accrualSchedule"]
    accrualStatus?: ExpenseApplication["accrualStatus"]
    vouchers?: ExpenseApplication["vouchers"]
    accrualAdjustments?: ExpenseApplication["accrualAdjustments"]
  },
): ExpenseApplication {
  const {
    details,
    operationLogs = [],
    accrualSchedule = [],
    accrualStatus = "未计提",
    vouchers = [],
    accrualAdjustments = [],
    ...rest
  } = base
  return {`,
)

apps = apps.replace(
  /    accrualSchedule,\n    accrualStatus,/,
  `    accrualSchedule,
    accrualStatus,
    vouchers,
    accrualAdjustments,`,
)

// Add vouchers for app-2
apps = apps.replace(
  /id: "app-2",[\s\S]*?accrualSchedule: \[\s*\{\s*id: "accrual-app2-1",[\s\S]*?postedBy: "温卡莉",\s*\},\s*\],/,
  (match) => {
    if (match.includes("vouchers:")) return match
    return match.replace(
      /\],\n    attachments: \["发票.pdf"\]/,
      `],
    vouchers: [
      {
        id: "v-app2-1",
        voucherNo: "JZ-2026-05-0231",
        voucherStatus: "已记账",
        sourceType: "正常下推",
        amount: 96500,
        accountingPeriod: "2026-05",
        scheduleItemId: "accrual-app2-1",
        pushedAt: "2026/05/29 10:30:00",
        pushedBy: "温卡莉",
      },
    ],
    accrualAdjustments: [],
    attachments: ["发票.pdf"]`,
    )
  },
)

// Add vouchers for app-5 with partial reversal demo
apps = apps.replace(
  /id: "app-5",[\s\S]*?accrualSchedule: \[\s*\{\s*id: "accrual-app5-1",[\s\S]*?postedBy: "温卡莉",\s*\},\s*\],/,
  (match) => {
    if (match.includes("vouchers:")) return match
    return match.replace(
      /\],\n    attachments: \["合作协议.pdf", "结案报告.pdf"\]/,
      `],
    vouchers: [
      {
        id: "v-app5-1",
        voucherNo: "JZ-2026-05-0188",
        voucherStatus: "已红冲",
        sourceType: "正常下推",
        amount: 120000,
        accountingPeriod: "2026-05",
        scheduleItemId: "accrual-app5-1",
        pushedAt: "2026/05/16 14:20:00",
        pushedBy: "温卡莉",
      },
      {
        id: "v-app5-2",
        voucherNo: "JZ-2026-06-0456",
        voucherStatus: "已提交",
        sourceType: "调账下推",
        amount: -30000,
        accountingPeriod: "2026-06",
        scheduleItemId: "accrual-app5-1",
        relatedVoucherId: "v-app5-1",
        reversalReason: "达人合作效果未达预期，部分冲销",
        adjustmentId: "adj-app5-1",
        kingdeeBizNo: "TZ2026061234",
        pushedAt: "2026/06/02 11:00:00",
        pushedBy: "温卡莉",
      },
    ],
    accrualAdjustments: [
      {
        id: "adj-app5-1",
        applyId: "app-5",
        type: "部分冲销",
        reason: "达人合作效果未达预期，部分冲销",
        mode: "次月负数单",
        targetPeriods: [{ scheduleItemId: "accrual-app5-1", amount: 30000 }],
        status: "成功",
        resultVoucherIds: ["v-app5-2"],
        adjustmentDocNo: "TZ2026061234",
        createdAt: "2026/06/02 11:00:00",
        createdBy: "温卡莉",
      },
    ],
    attachments: ["合作协议.pdf", "结案报告.pdf"]`,
    )
  },
)

// Update app-5 accrualStatus to 部分冲销 and accrualAmount
apps = apps.replace(
  /(id: "app-5",[\s\S]*?)accrualAmount: 120000,/,
  "$1accrualAmount: 90000,\n    accrualStatus: \"部分冲销\",",
)
apps = apps.replace(
  /(id: "app-5",[\s\S]*?)accrualStatus: "已完成计提",\n    accrualRule:/,
  "$1accrualRule:",
)

fs.writeFileSync(filePath, apps + restPart, "utf8")
console.log("mock-data migrated")
