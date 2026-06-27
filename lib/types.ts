// 财务中台 — 类型定义

export type DocStatus = "审核中" | "已完成" | "已关闭"
export type VoucherStatus = "已创建" | "已提交" | "已记账" | "已红冲"
export type PushStatus = "未下推" | "下推成功" | "下推失败"

export type PaymentDocType =
  | "平台充值"
  | "线下付款"
  | "综合采购"
  | "员工报销"
  | "对私申请"
  | "账扣费用"

export type InvoiceType = "增值税专用发票" | "增值税普通发票" | "其他"

export type ApprovalRole = "出纳" | "财务经理"
export type PaymentApprovalStage = "待出纳审批" | "待财务经理审批"
export type ApprovalAction = "通过" | "驳回" | "修改付款账号"

export interface ApprovalLog {
  id: string
  approver: string // 审批人
  role: ApprovalRole // 审批人角色
  time: string // 审批时间
  action: ApprovalAction // 操作
  remark?: string
}

export interface OperationLog {
  id: string
  operator: string // 操作人
  time: string // 操作时间
  action: string // 操作
  remark?: string
}

export type AccrualScheduleStatus = "未计提" | "已计提"
export type AccrualRuleType = "全额当月" | "按月分摊"
export type AccrualPostStatus =
  | "未计提"
  | "部分计提"
  | "已完成计提"
  | "计提失败"

export type AccrualDocOperationType = "计提" | "红字冲销" | "补提计提"
export type AccrualDocPushStatus = "下推中" | "下推成功" | "下推失败"
export type AccrualDocReversalStatus = "未冲销" | "部分冲销" | "已冲销"
export type AccrualAdjustmentType = "差异红冲" | "全额红冲" | "补提计提"
export type AccrualAdjustmentMode = "当期红冲" | "次月负数单" | "当期补提" | "次月补提单"
export type AccrualAdjustmentStatus = "处理中" | "成功" | "失败"

export interface AccrualDocument {
  id: string
  accrualDocNo: string
  operationType: AccrualDocOperationType
  scheduleItemId: string
  accountingPeriod: string
  amount: number
  docStatus: "已审核"
  pushStatus: AccrualDocPushStatus
  pushError?: string
  reversalStatus: AccrualDocReversalStatus
  reversalDocNo?: string
  relatedDocNo?: string
  voucherNo?: string
  voucherStatus?: VoucherStatus
  kingdeeBizNo?: string
  pushedAt: string
  pushedBy: string
  reason?: string
  adjustmentId?: string
}

export interface AccrualAdjustment {
  id: string
  applyId: string
  type: AccrualAdjustmentType
  reason: string
  mode: AccrualAdjustmentMode
  sourceDocId?: string
  sourceDocNo?: string
  resultDocNo?: string
  targetScheduleItemId?: string
  targetPeriod?: string
  amount: number
  expenseAmountBefore: number
  expenseAmountAfter: number
  status: AccrualAdjustmentStatus
  resultDocIds: string[]
  adjustmentDocNo?: string
  createdAt: string
  createdBy: string
  errorMessage?: string
}

export interface AccrualScheduleItem {
  id: string
  period: string
  periodLabel: string
  amount: number
  status: AccrualScheduleStatus
  postedAt?: string
  postedBy?: string
}

// 费用申请单 — 明细行
export interface ApplicationDetail {
  detailRemark: string // 备注（明细）
  department: string // 归属部门
  expenseItem: string // 费用项目
  expenseName: string // 费用名称
  brand: string // 品牌
  customerShortName: string // 客户简称
  amountExclTax: number // 不含税金额
  taxRate: string // 税率
  taxAmount: number // 税额
  expenseAmount: number // 费用金额
  invoiceType: InvoiceType // 发票类型
  productCategory: string // 产品分类
  adPlatform: string // 投放渠道
  salesChannel: string // 销售渠道
  flowTool: string // 投流工具
  projectName: string // 项目名称
  rdProject: string // 研发项目
  rdProjectSet: string // 研发项目集
}

// 费用申请单
export interface ExpenseApplication {
  id: string
  applyNo: string // 申请单号
  oaStatus: DocStatus // OA 单据状态
  counterpartyType: string // 往来单位类型
  counterparty: string // 往来方
  currency: string // 币种
  companyShortName: string // 公司简称
  headerRemark: string // 备注（主表）
  startDate: string // 开始日期
  endDate: string // 结束日期
  amountExclTax: number // 不含税金额（汇总明细）
  taxAmount: number // 税额（汇总明细）
  expenseAmount: number // 费用金额（当前有效）
  originalExpenseAmount: number // OA 原始费用金额
  originalAmountExclTax?: number
  originalTaxAmount?: number
  payMethod: string // 支付方式
  accrualAmount: number // 净计提金额
  paymentAmount: number // 付款金额
  paymentNo: string // 付款单号
  reimburseAmount: number // 报销金额
  reimburseNo: string // 报销单号
  handler: string // 经办人
  requester: string // 需求人
  createdDate: string // 创建日期
  source: string // 单据来源
  accrualStatus: AccrualPostStatus
  accrualError?: string
  attachments: string[] // 附件
  details: ApplicationDetail[] // 明细表
  operationLogs: OperationLog[] // 操作日志
  accrualRule?: AccrualRuleType
  accrualSchedule: AccrualScheduleItem[]
  accrualDocuments: AccrualDocument[]
  accrualAdjustments: AccrualAdjustment[]
}

// 费用付款单 — 明细行
export interface PaymentDetail {
  handler: string // 经办人
  amountExclTax: number // 不含税金额
  taxRate: string // 税率
  taxAmount: number // 税额
  paymentAmount: number // 付款金额（明细）
  invoiceType: InvoiceType // 发票类型
  payChannel: "银行存款" | "其他货币资金" // 支付方式（明细）
  department: string // 归属部门
  expenseItem: string // 费用项目
  flowPlacementMethod: string // 信息流投流方式
  detailRemark: string // 备注
  rdProject: string // 研发项目
  rdProjectSet: string // 研发项目集
  remitCode: string // 汇款码
}

// 费用付款单
export interface ExpensePayment {
  id: string
  paymentNo: string // 付款单号
  docType: PaymentDocType // 单据类型
  status: DocStatus // 单据状态
  paymentMethod: string // 付款方式
  requester: string // 需求人
  counterpartyType: string // 往来单位类型
  counterparty: string // 往来方
  companyShortName: string // 公司简称
  expenseName: string // 费用名称
  currency: string // 币种
  amountExclTax: number // 不含税金额（汇总明细）
  totalPaymentAmount: number // 付款金额（汇总明细）
  paymentDate: string // 付款日期
  receiverType: string // 收款单位类型
  receiver: string // 收款方
  receivingBank: string // 收款银行
  receivingAccount: string // 收款账号
  cnaps: string // 联行号
  customer: string // 客户
  invoiceForm: "财务开票" | "先款后票" | "先票后款" // 来票形式
  createdDate: string // 创建日期
  relatedApplyNo: string // 关联申请单号
  pushStatus: PushStatus
  pushError?: string
  voucherNo: string // 凭证号
  voucherStatus: VoucherStatus // 凭证状态
  source: string // 单据来源
  payAccount: string // 付款账号
  details: PaymentDetail[] // 明细表
  approvalStage?: PaymentApprovalStage // 审批阶段（审核中时有效）
  approvalLogs: ApprovalLog[] // 审批日志
}

// 费用报销单 — 明细行
export interface ReimbursementDetail {
  expenseItem: string // 费用项目
  invoiceType: InvoiceType // 发票类型
  taxRate: string // 税率
  amountExclTax: number // 不含税金额
  taxAmount: number // 税额
  department: string // 归属部门
}

// 费用报销单
export interface ExpenseReimbursement {
  id: string
  reimburseNo: string // 报销单号
  status: DocStatus // 单据状态
  companyShortName: string // 公司简称
  counterpartyType: string // 往来单位类型
  counterparty: string // 往来方
  reimburseAmount: number // 报销金额（汇总明细）
  invoiceAttachments: string[] // 发票附件
  payMethod: string // 支付方式
  paidAmount: number // 已付款金额
  reimbursedAmount: number // 已报销金额
  consumedAmount: number // 消耗金额
  handler: string // 经办人
  createdDate: string // 创建日期
  pushStatus: PushStatus
  pushError?: string
  voucherNo: string // 凭证号
  voucherStatus: VoucherStatus // 凭证状态
  source: string // 单据来源
  details: ReimbursementDetail[] // 明细表
}

// 通知
export interface Notification {
  id: string
  type: "凭证" | "付款" | "分拣"
  result: "成功" | "失败"
  title: string
  desc: string
  time: string
  read: boolean
  targetModule: "application" | "payment" | "reimbursement"
  targetId: string
}

// 基础资料
export interface BasicDataItem {
  id: string
  code: string // 编码
  name: string // 名称
  expenseName?: string // 费用名称（费用项目专用父级分类）
  kingdeeCode?: string // 金蝶部门编码（组织架构专用，可手动维护）
  syncStatus: "已同步" | "同步中" | "同步失败"
  enabled: boolean // 启用状态
  lastSyncTime: string // 最近同步时间
  source: string // 数据来源
  syncMethod: string // 同步方式
}

export interface SyncLog {
  time: string
  result: "成功" | "失败"
  message: string
}
