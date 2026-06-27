import { formatMoney } from "./format"
import type { ExpenseReimbursement, ReimbursementDetail } from "./types"
import type { ColumnOption } from "@/components/list-toolbar"

export const REIMBURSEMENT_COLUMNS: ColumnOption[] = [
  { key: "reimburseNo", label: "报销单号", type: "string", scope: "main" },
  { key: "status", label: "单据状态", type: "string", scope: "main" },
  { key: "companyShortName", label: "公司简称", type: "string", scope: "main" },
  { key: "counterpartyType", label: "往来单位类型", type: "string", scope: "main" },
  { key: "counterparty", label: "往来方", type: "string", scope: "main" },
  { key: "reimburseAmount", label: "报销金额", type: "number", scope: "main" },
  { key: "expenseItem", label: "费用项目", type: "string", scope: "detail" },
  { key: "invoiceType", label: "发票类型", type: "string", scope: "detail" },
  { key: "detailTaxRate", label: "税率", type: "string", scope: "detail" },
  { key: "detailAmountExclTax", label: "不含税金额", type: "number", scope: "detail" },
  { key: "detailTaxAmount", label: "税额", type: "number", scope: "detail" },
  { key: "department", label: "归属部门", type: "string", scope: "detail" },
  { key: "payMethod", label: "支付方式", type: "string", scope: "main" },
  { key: "paidAmount", label: "已付款金额", type: "number", scope: "main" },
  { key: "reimbursedAmount", label: "已报销金额", type: "number", scope: "main" },
  { key: "consumedAmount", label: "消耗金额", type: "number", scope: "main" },
  { key: "handler", label: "经办人", type: "string", scope: "main" },
  { key: "createdDate", label: "创建日期", type: "date", scope: "main" },
  { key: "voucherNo", label: "凭证号", type: "string", scope: "main" },
  { key: "voucherStatus", label: "凭证状态", type: "string", scope: "main" },
  { key: "source", label: "单据来源", type: "string", scope: "main" },
]

export const REIMBURSEMENT_DEFAULT_VISIBLE: Record<string, boolean> = {
  reimburseNo: true,
  status: true,
  companyShortName: true,
  counterpartyType: true,
  counterparty: true,
  reimburseAmount: true,
  expenseItem: true,
  department: true,
  handler: true,
  createdDate: true,
  source: true,
}

const DETAIL_FIELD_MAP: Record<string, keyof ReimbursementDetail> = {
  expenseItem: "expenseItem",
  invoiceType: "invoiceType",
  detailTaxRate: "taxRate",
  detailAmountExclTax: "amountExclTax",
  detailTaxAmount: "taxAmount",
  department: "department",
}

export function isReimbursementDetailColumn(field: string): boolean {
  return field in DETAIL_FIELD_MAP
}

export function getReimbursementFilterValue(
  reimbursement: ExpenseReimbursement,
  field: string,
): string {
  if (isReimbursementDetailColumn(field)) {
    const key = DETAIL_FIELD_MAP[field]
    return reimbursement.details.map((d) => String(d[key] ?? "")).join("|")
  }
  return getReimbursementMainCellDisplay(reimbursement, field).raw
}

export function getReimbursementMainCellDisplay(
  reimbursement: ExpenseReimbursement,
  field: string,
): { text: string; raw: string; isMoney: boolean } {
  const col = REIMBURSEMENT_COLUMNS.find((c) => c.key === field)
  const isMoney = col?.type === "number"

  if (field === "status") {
    return { text: reimbursement.status, raw: reimbursement.status, isMoney: false }
  }
  if (field === "voucherStatus") {
    return {
      text: reimbursement.voucherStatus,
      raw: reimbursement.voucherStatus,
      isMoney: false,
    }
  }

  const mainValue = reimbursement[field as keyof ExpenseReimbursement]
  if (isMoney && typeof mainValue === "number") {
    return {
      text: formatMoney(mainValue),
      raw: String(mainValue),
      isMoney: true,
    }
  }
  const text = mainValue != null && mainValue !== "" ? String(mainValue) : "—"
  return { text, raw: text === "—" ? "" : text, isMoney: false }
}

export function getReimbursementDetailCellDisplay(
  detail: ReimbursementDetail,
  field: string,
): { text: string; isMoney: boolean } {
  const col = REIMBURSEMENT_COLUMNS.find((c) => c.key === field)
  const isMoney = col?.type === "number"
  const key = DETAIL_FIELD_MAP[field]
  const value = detail[key]

  if (value == null || value === "") {
    return { text: "—", isMoney: !!isMoney }
  }
  if (isMoney && typeof value === "number") {
    return { text: formatMoney(value), isMoney: true }
  }
  return { text: String(value), isMoney: false }
}
