import { formatMoney } from "./format"
import type { ExpensePayment, PaymentDetail } from "./types"
import type { ColumnOption } from "@/components/list-toolbar"

export const PAYMENT_COLUMNS: ColumnOption[] = [
  { key: "paymentMethod", label: "付款方式", type: "string", scope: "main" },
  { key: "paymentNo", label: "付款单号", type: "string", scope: "main" },
  { key: "docType", label: "单据类型", type: "string", scope: "main" },
  { key: "status", label: "单据状态", type: "string", scope: "main" },
  { key: "handler", label: "经办人", type: "string", scope: "detail" },
  { key: "requester", label: "需求人", type: "string", scope: "main" },
  { key: "counterpartyType", label: "往来单位类型", type: "string", scope: "main" },
  { key: "counterparty", label: "往来方", type: "string", scope: "main" },
  { key: "companyShortName", label: "公司简称", type: "string", scope: "main" },
  { key: "expenseName", label: "费用名称", type: "string", scope: "main" },
  { key: "currency", label: "币种", type: "string", scope: "main" },
  { key: "detailAmountExclTax", label: "不含税金额", type: "number", scope: "detail" },
  { key: "detailTaxRate", label: "税率", type: "string", scope: "detail" },
  { key: "detailTaxAmount", label: "税额", type: "number", scope: "detail" },
  { key: "amountExclTax", label: "不含税金额", type: "number", scope: "main" },
  { key: "detailPaymentAmount", label: "付款金额", type: "number", scope: "detail" },
  { key: "totalPaymentAmount", label: "付款金额", type: "number", scope: "main" },
  { key: "paymentDate", label: "付款日期", type: "date", scope: "main" },
  { key: "receiverType", label: "收款单位类型", type: "string", scope: "main" },
  { key: "receiver", label: "收款方", type: "string", scope: "main" },
  { key: "invoiceType", label: "发票类型", type: "string", scope: "detail" },
  { key: "receivingBank", label: "收款银行", type: "string", scope: "main" },
  { key: "receivingAccount", label: "收款账号", type: "string", scope: "main" },
  { key: "cnaps", label: "联行号", type: "string", scope: "main" },
  { key: "payChannel", label: "支付方式", type: "string", scope: "detail" },
  { key: "department", label: "归属部门", type: "string", scope: "detail" },
  { key: "expenseItem", label: "费用项目", type: "string", scope: "detail" },
  { key: "flowPlacementMethod", label: "信息流投流方式", type: "string", scope: "detail" },
  { key: "customer", label: "客户", type: "string", scope: "main" },
  { key: "invoiceForm", label: "来票形式", type: "string", scope: "main" },
  { key: "detailRemark", label: "备注", type: "string", scope: "detail" },
  { key: "createdDate", label: "创建日期", type: "date", scope: "main" },
  { key: "relatedApplyNo", label: "关联申请单号", type: "string", scope: "main" },
  { key: "voucherNo", label: "凭证号", type: "string", scope: "main" },
  { key: "voucherStatus", label: "凭证状态", type: "string", scope: "main" },
  { key: "source", label: "单据来源", type: "string", scope: "main" },
  { key: "payAccount", label: "付款账号", type: "string", scope: "main" },
  { key: "rdProject", label: "研发项目", type: "string", scope: "detail" },
  { key: "rdProjectSet", label: "研发项目集", type: "string", scope: "detail" },
  { key: "remitCode", label: "汇款码", type: "string", scope: "detail" },
]

export const PAYMENT_DEFAULT_VISIBLE: Record<string, boolean> = {
  paymentNo: true,
  docType: true,
  status: true,
  counterpartyType: true,
  counterparty: true,
  companyShortName: true,
  expenseName: true,
  totalPaymentAmount: true,
  handler: true,
  requester: true,
  paymentDate: true,
  receiver: true,
  createdDate: true,
  relatedApplyNo: true,
}

const DETAIL_FIELD_MAP: Record<string, keyof PaymentDetail> = {
  handler: "handler",
  detailAmountExclTax: "amountExclTax",
  detailTaxRate: "taxRate",
  detailTaxAmount: "taxAmount",
  detailPaymentAmount: "paymentAmount",
  invoiceType: "invoiceType",
  payChannel: "payChannel",
  department: "department",
  expenseItem: "expenseItem",
  flowPlacementMethod: "flowPlacementMethod",
  detailRemark: "detailRemark",
  rdProject: "rdProject",
  rdProjectSet: "rdProjectSet",
  remitCode: "remitCode",
}

export function isPaymentDetailColumn(field: string): boolean {
  return field in DETAIL_FIELD_MAP
}

export function getPaymentFilterValue(payment: ExpensePayment, field: string): string {
  if (isPaymentDetailColumn(field)) {
    const key = DETAIL_FIELD_MAP[field]
    return payment.details.map((d) => String(d[key] ?? "")).join("|")
  }
  return getPaymentMainCellDisplay(payment, field).raw
}

export function getPaymentMainCellDisplay(
  payment: ExpensePayment,
  field: string,
): { text: string; raw: string; isMoney: boolean } {
  const col = PAYMENT_COLUMNS.find((c) => c.key === field)
  const isMoney = col?.type === "number"

  if (field === "status") {
    return { text: payment.status, raw: payment.status, isMoney: false }
  }
  if (field === "voucherStatus") {
    return { text: payment.voucherStatus, raw: payment.voucherStatus, isMoney: false }
  }

  const mainValue = payment[field as keyof ExpensePayment]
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

export function getPaymentDetailCellDisplay(
  detail: PaymentDetail,
  field: string,
): { text: string; isMoney: boolean } {
  const col = PAYMENT_COLUMNS.find((c) => c.key === field)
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
