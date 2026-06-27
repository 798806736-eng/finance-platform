import { formatMoney } from "./format"
import type { ExpenseApplication, ApplicationDetail } from "./types"
import type { ColumnOption } from "@/components/list-toolbar"

export const APPLICATION_COLUMNS: ColumnOption[] = [
  { key: "applyNo", label: "申请单号", type: "string", scope: "main" },
  { key: "counterpartyType", label: "往来单位类型", type: "string", scope: "main" },
  { key: "counterparty", label: "往来方", type: "string", scope: "main" },
  { key: "oaStatus", label: "OA单据状态", type: "string", scope: "main" },
  { key: "accrualStatus", label: "计提状态", type: "string", scope: "main" },
  { key: "currency", label: "币种", type: "string", scope: "main" },
  { key: "companyShortName", label: "公司简称", type: "string", scope: "main" },
  { key: "headerRemark", label: "备注", type: "string", scope: "main" },
  { key: "detailRemark", label: "备注", type: "string", scope: "detail" },
  { key: "department", label: "归属部门", type: "string", scope: "detail" },
  { key: "expenseItem", label: "费用项目", type: "string", scope: "detail" },
  { key: "expenseName", label: "费用名称", type: "string", scope: "detail" },
  { key: "brand", label: "品牌", type: "string", scope: "detail" },
  { key: "customerShortName", label: "客户简称", type: "string", scope: "detail" },
  { key: "startDate", label: "开始日期", type: "date", scope: "main" },
  { key: "endDate", label: "结束日期", type: "date", scope: "main" },
  { key: "detailAmountExclTax", label: "不含税金额", type: "number", scope: "detail" },
  { key: "detailTaxRate", label: "税率", type: "string", scope: "detail" },
  { key: "detailTaxAmount", label: "税额", type: "number", scope: "detail" },
  { key: "detailExpenseAmount", label: "费用金额", type: "number", scope: "detail" },
  { key: "amountExclTax", label: "不含税金额", type: "number", scope: "main" },
  { key: "taxAmount", label: "税额", type: "number", scope: "main" },
  { key: "expenseAmount", label: "费用金额", type: "number", scope: "main" },
  { key: "invoiceType", label: "发票类型", type: "string", scope: "detail" },
  { key: "payMethod", label: "支付方式", type: "string", scope: "main" },
  { key: "productCategory", label: "产品分类", type: "string", scope: "detail" },
  { key: "adPlatform", label: "投放渠道", type: "string", scope: "detail" },
  { key: "salesChannel", label: "销售渠道", type: "string", scope: "detail" },
  { key: "flowTool", label: "投流工具", type: "string", scope: "detail" },
  { key: "projectName", label: "项目名称", type: "string", scope: "detail" },
  { key: "accrualAmount", label: "计提金额", type: "number", scope: "main" },
  { key: "paymentAmount", label: "付款金额", type: "number", scope: "main" },
  { key: "paymentNo", label: "付款单号", type: "string", scope: "main" },
  { key: "reimburseAmount", label: "报销金额", type: "number", scope: "main" },
  { key: "reimburseNo", label: "报销单号", type: "string", scope: "main" },
  { key: "handler", label: "经办人", type: "string", scope: "main" },
  { key: "requester", label: "需求人", type: "string", scope: "main" },
  { key: "createdDate", label: "创建日期", type: "date", scope: "main" },
  { key: "source", label: "单据来源", type: "string", scope: "main" },
  { key: "rdProject", label: "研发项目", type: "string", scope: "detail" },
  { key: "rdProjectSet", label: "研发项目集", type: "string", scope: "detail" },
]

export const APPLICATION_DEFAULT_VISIBLE: Record<string, boolean> = {
  applyNo: true,
  oaStatus: true,
  accrualStatus: true,
  counterpartyType: true,
  counterparty: true,
  companyShortName: true,
  expenseAmount: true,
  expenseItem: true,
  expenseName: true,
  handler: true,
  requester: true,
  createdDate: true,
  source: true,
}

const DETAIL_FIELD_MAP: Record<string, keyof ApplicationDetail> = {
  detailRemark: "detailRemark",
  department: "department",
  expenseItem: "expenseItem",
  expenseName: "expenseName",
  brand: "brand",
  customerShortName: "customerShortName",
  detailAmountExclTax: "amountExclTax",
  detailTaxRate: "taxRate",
  detailTaxAmount: "taxAmount",
  detailExpenseAmount: "expenseAmount",
  invoiceType: "invoiceType",
  productCategory: "productCategory",
  adPlatform: "adPlatform",
  salesChannel: "salesChannel",
  flowTool: "flowTool",
  projectName: "projectName",
  rdProject: "rdProject",
  rdProjectSet: "rdProjectSet",
}

export function isApplicationDetailColumn(field: string): boolean {
  return field in DETAIL_FIELD_MAP
}

export function getApplicationFilterValue(
  app: ExpenseApplication,
  field: string,
): string {
  if (isApplicationDetailColumn(field)) {
    const key = DETAIL_FIELD_MAP[field]
    return app.details.map((d) => String(d[key] ?? "")).join("|")
  }
  return getApplicationMainCellDisplay(app, field).raw
}

export function getApplicationMainCellDisplay(
  app: ExpenseApplication,
  field: string,
): { text: string; raw: string; isMoney: boolean } {
  const col = APPLICATION_COLUMNS.find((c) => c.key === field)
  const isMoney = col?.type === "number"

  if (field === "oaStatus") {
    return { text: app.oaStatus, raw: app.oaStatus, isMoney: false }
  }
  if (field === "accrualStatus") {
    return { text: app.accrualStatus, raw: app.accrualStatus, isMoney: false }
  }

  const mainValue = app[field as keyof ExpenseApplication]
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

export function getApplicationDetailCellDisplay(
  detail: ApplicationDetail,
  field: string,
): { text: string; isMoney: boolean } {
  const col = APPLICATION_COLUMNS.find((c) => c.key === field)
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

/** @deprecated use getApplicationMainCellDisplay / getApplicationDetailCellDisplay */
export function getApplicationCellDisplay(
  app: ExpenseApplication,
  field: string,
): { text: string; raw: string; isMoney: boolean; multi: boolean } {
  if (isApplicationDetailColumn(field)) {
    const values = app.details.map((d) => {
      const { text } = getApplicationDetailCellDisplay(d, field)
      return text
    })
    return {
      text: values[0] ?? "—",
      raw: values.join("|"),
      isMoney: APPLICATION_COLUMNS.find((c) => c.key === field)?.type === "number",
      multi: values.length > 1,
    }
  }
  const main = getApplicationMainCellDisplay(app, field)
  return { ...main, multi: false }
}
