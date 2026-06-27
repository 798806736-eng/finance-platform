import fs from "fs"

const base = "lib/mock-data.ts"
const tail = "lib/mock-data-tail.ts"

let head = fs.readFileSync(base, "utf8").trimEnd()
let tailContent = fs.readFileSync(tail, "utf8")

const paymentPatches = [
  {
    id: "pay-1",
    extra: `    approvalStage: "待出纳审批",
    approvalLogs: [],`,
  },
  {
    id: "pay-2",
    extra: `    approvalLogs: [
      { id: "log-pay2-1", approver: "温卡莉", role: "出纳", time: "2026/05/29 14:30:15", action: "通过" },
      { id: "log-pay2-2", approver: "张明", role: "财务经理", time: "2026/05/29 16:45:22", action: "通过" },
    ],`,
  },
  {
    id: "pay-3",
    extra: `    approvalStage: "待财务经理审批",
    approvalLogs: [
      { id: "log-pay3-1", approver: "温卡莉", role: "出纳", time: "2026/05/31 10:20:08", action: "通过" },
    ],`,
  },
  {
    id: "pay-4",
    extra: `    approvalLogs: [
      { id: "log-pay4-1", approver: "温卡莉", role: "出纳", time: "2026/05/16 11:05:33", action: "通过" },
      { id: "log-pay4-2", approver: "张明", role: "财务经理", time: "2026/05/16 15:18:47", action: "通过" },
    ],`,
  },
  {
    id: "pay-5",
    extra: `    approvalLogs: [
      { id: "log-pay5-1", approver: "温卡莉", role: "出纳", time: "2026/05/22 09:42:18", action: "驳回", remark: "个人达人合作需求已取消，无需付款" },
    ],`,
  },
  {
    id: "pay-6",
    extra: `    approvalStage: "待出纳审批",
    approvalLogs: [],`,
  },
]

for (const { id, extra } of paymentPatches) {
  const re = new RegExp(
    `(id: "${id}"[\\s\\S]*?details: \\[[\\s\\S]*?\\],\\n)(  \\},)`,
  )
  tailContent = tailContent.replace(re, `$1${extra}\n$2`)
}

fs.writeFileSync(base, `${head}\n\n${tailContent}`)
console.log("merged", fs.readFileSync(base, "utf8").split("\n").length, "lines")
