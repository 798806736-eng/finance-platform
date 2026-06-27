"use client"

import { useState, use } from "react"
import { notFound } from "next/navigation"
import { useFinance } from "@/lib/finance-context"
import { formatMoney } from "@/lib/format"
import {
  DocStatusBadge,
  VoucherStatusBadge,
  AccrualStatusBadge,
} from "@/components/status-badge"
import { DetailHeader, PushErrorAlert } from "@/components/detail-header"
import { SectionCard, FieldGrid, Field } from "@/components/detail-blocks"
import { ApplicationActions } from "@/components/application-actions"
import { AccrualAdjustmentDialog } from "@/components/accrual-adjustment-dialog"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SlidersHorizontal } from "lucide-react"
import {
  resolveAccrualRule,
  getScheduleNetAmount,
  canAdjustAccrual,
} from "@/lib/accrual"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { AccrualDocOperationType } from "@/lib/types"

const operationTypeStyles: Record<AccrualDocOperationType, string> = {
  计提: "border-sky-200 bg-sky-50 text-sky-700",
  红字冲销: "border-rose-200 bg-rose-50 text-rose-700",
  补提计提: "border-amber-200 bg-amber-50 text-amber-700",
}

const pushStatusStyles: Record<string, string> = {
  下推中: "border-sky-200 bg-sky-50 text-sky-700",
  下推成功: "border-emerald-200 bg-emerald-50 text-emerald-700",
  下推失败: "border-rose-200 bg-rose-50 text-rose-700",
}

const reversalStatusStyles: Record<string, string> = {
  未冲销: "border-slate-200 bg-slate-50 text-slate-600",
  部分冲销: "border-orange-200 bg-orange-50 text-orange-700",
  已冲销: "border-rose-200 bg-rose-50 text-rose-700",
}

export default function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { applications, submitAccrualAdjustment } = useFinance()
  const app = applications.find((a) => a.id === id)
  const [adjustOpen, setAdjustOpen] = useState(false)

  if (!app) return notFound()

  const showAdjust = canAdjustAccrual(app)
  const hasOriginalDiff = app.originalExpenseAmount !== app.expenseAmount

  return (
    <div className="pb-8">
      <DetailHeader
        title={`费用申请单 ${app.applyNo}`}
        subtitle={`创建于 ${app.createdDate} · 来源 ${app.source}`}
        badges={
          <div className="flex items-center gap-1.5">
            <DocStatusBadge status={app.oaStatus} />
            <AccrualStatusBadge status={app.accrualStatus} />
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            {showAdjust && (
              <Button variant="outline" size="sm" onClick={() => setAdjustOpen(true)}>
                <SlidersHorizontal className="mr-1.5 h-4 w-4" />
                计提调整
              </Button>
            )}
            <ApplicationActions application={app} variant="detail" />
          </div>
        }
      />

      <div className="space-y-5 p-6">
        {app.accrualError && <PushErrorAlert reason={app.accrualError} />}

        <div className="grid grid-cols-2 gap-4 rounded-lg border bg-card p-5 sm:grid-cols-4">
          <div>
            <div className="text-xs text-muted-foreground">费用金额（当前）</div>
            <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-primary">
              {formatMoney(app.expenseAmount)}
            </div>
            {hasOriginalDiff && (
              <div className="mt-0.5 text-xs text-muted-foreground">
                原始 {formatMoney(app.originalExpenseAmount)}
              </div>
            )}
          </div>
          <div>
            <div className="text-xs text-muted-foreground">不含税金额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(app.amountExclTax)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">税额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(app.taxAmount)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">净计提金额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(app.accrualAmount)}
            </div>
          </div>
        </div>

        <SectionCard title="单据主信息">
          <FieldGrid cols={4}>
            <Field label="申请单号">{app.applyNo}</Field>
            <Field label="往来单位类型">{app.counterpartyType}</Field>
            <Field label="往来方">{app.counterparty}</Field>
            <Field label="OA 单据状态">
              <DocStatusBadge status={app.oaStatus} />
            </Field>
            <Field label="计提状态">
              <AccrualStatusBadge status={app.accrualStatus} />
            </Field>
            <Field label="币种">{app.currency}</Field>
            <Field label="公司简称">{app.companyShortName}</Field>
            <Field label="开始日期">{app.startDate}</Field>
            <Field label="结束日期">{app.endDate}</Field>
            <Field label="支付方式">{app.payMethod}</Field>
            <Field label="净计提金额" money valueAlign="left">
              {formatMoney(app.accrualAmount)}
            </Field>
            <Field label="经办人">{app.handler}</Field>
            <Field label="需求人">{app.requester}</Field>
            <Field label="创建日期">{app.createdDate}</Field>
            <Field label="单据来源">{app.source}</Field>
          </FieldGrid>
          <div className="mt-4 border-t pt-4">
            <Field label="备注">{app.headerRemark || null}</Field>
          </div>
        </SectionCard>

        <section className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center gap-2 border-b bg-muted/30 px-5 py-3">
            <span className="h-4 w-1 rounded-full bg-primary" />
            <h3 className="text-sm font-semibold">明细</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="whitespace-nowrap">归属部门</TableHead>
                  <TableHead className="whitespace-nowrap">费用项目</TableHead>
                  <TableHead className="whitespace-nowrap">费用名称</TableHead>
                  <TableHead className="whitespace-nowrap">品牌</TableHead>
                  <TableHead className="whitespace-nowrap">客户简称</TableHead>
                  <TableHead className="whitespace-nowrap">不含税金额</TableHead>
                  <TableHead className="whitespace-nowrap">税率</TableHead>
                  <TableHead className="whitespace-nowrap">税额</TableHead>
                  <TableHead className="whitespace-nowrap">费用金额</TableHead>
                  <TableHead className="whitespace-nowrap">发票类型</TableHead>
                  <TableHead className="whitespace-nowrap">产品分类</TableHead>
                  <TableHead className="whitespace-nowrap">投放渠道</TableHead>
                  <TableHead className="whitespace-nowrap">销售渠道</TableHead>
                  <TableHead className="whitespace-nowrap">投流工具</TableHead>
                  <TableHead className="whitespace-nowrap">项目名称</TableHead>
                  <TableHead className="whitespace-nowrap">研发项目</TableHead>
                  <TableHead className="whitespace-nowrap">研发项目集</TableHead>
                  <TableHead className="whitespace-nowrap">备注</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {app.details.map((d, i) => (
                  <TableRow key={i}>
                    <TableCell className="whitespace-nowrap">{d.department}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.expenseItem}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.expenseName}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.brand}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.customerShortName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums">
                      {formatMoney(d.amountExclTax)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">{d.taxRate}</TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums">
                      {formatMoney(d.taxAmount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums font-medium">
                      {formatMoney(d.expenseAmount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{d.invoiceType}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.productCategory}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{d.adPlatform}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.salesChannel}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{d.flowTool}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.projectName}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.rdProject}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.rdProjectSet}
                    </TableCell>
                    <TableCell className="max-w-[160px] truncate text-muted-foreground">
                      {d.detailRemark || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {app.accrualSchedule.length > 0 && (
          <section className="overflow-hidden rounded-lg border bg-card">
            <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-primary" />
                <h3 className="text-sm font-semibold">计提信息</h3>
                <Badge variant="outline" className="font-normal">
                  {app.accrualRule ?? resolveAccrualRule(app)}
                </Badge>
              </div>
              <AccrualStatusBadge status={app.accrualStatus} />
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="whitespace-nowrap">计提期间</TableHead>
                    <TableHead className="whitespace-nowrap">计划金额</TableHead>
                    <TableHead className="whitespace-nowrap">净计提</TableHead>
                    <TableHead className="whitespace-nowrap">状态</TableHead>
                    <TableHead className="whitespace-nowrap">过账时间</TableHead>
                    <TableHead className="whitespace-nowrap">过账人</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {app.accrualSchedule.map((item) => {
                    const net = getScheduleNetAmount(item, app.accrualDocuments)
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="whitespace-nowrap font-medium">
                          {item.periodLabel}
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-mono tabular-nums">
                          {formatMoney(item.amount)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-mono tabular-nums font-medium">
                          {formatMoney(net)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-normal",
                              item.status === "已计提"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-amber-200 bg-amber-50 text-amber-700",
                            )}
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums">
                          {item.postedAt || "—"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          {item.postedBy || "—"}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {app.accrualAdjustments.length > 0 && (
              <div className="border-t">
                <div className="bg-muted/20 px-5 py-2 text-xs font-medium text-muted-foreground">
                  调整记录
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40">
                        <TableHead>时间</TableHead>
                        <TableHead>类型</TableHead>
                        <TableHead>处理方式</TableHead>
                        <TableHead>调整原因</TableHead>
                        <TableHead>金额</TableHead>
                        <TableHead>费用变更</TableHead>
                        <TableHead>调整单号</TableHead>
                        <TableHead>状态</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {app.accrualAdjustments.map((adj) => (
                        <TableRow key={adj.id}>
                          <TableCell className="font-mono text-xs tabular-nums">
                            {adj.createdAt}
                          </TableCell>
                          <TableCell>{adj.type}</TableCell>
                          <TableCell>{adj.mode}</TableCell>
                          <TableCell className="max-w-[180px] truncate text-muted-foreground">
                            {adj.reason}
                          </TableCell>
                          <TableCell className="font-mono tabular-nums">
                            {formatMoney(adj.amount)}
                          </TableCell>
                          <TableCell className="font-mono text-xs tabular-nums">
                            {formatMoney(adj.expenseAmountBefore)} →{" "}
                            {formatMoney(adj.expenseAmountAfter)}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {adj.adjustmentDocNo || adj.resultDocNo || "—"}
                          </TableCell>
                          <TableCell>{adj.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </section>
        )}

        {app.accrualDocuments.length > 0 && (
          <section className="overflow-hidden rounded-lg border bg-card">
            <div className="flex items-center gap-2 border-b bg-muted/30 px-5 py-3">
              <span className="h-4 w-1 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold">计提单</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="whitespace-nowrap">计提单号</TableHead>
                    <TableHead className="whitespace-nowrap">操作类型</TableHead>
                    <TableHead className="whitespace-nowrap">金额</TableHead>
                    <TableHead className="whitespace-nowrap">会计期间</TableHead>
                    <TableHead className="whitespace-nowrap">下推状态</TableHead>
                    <TableHead className="whitespace-nowrap">冲销状态</TableHead>
                    <TableHead className="whitespace-nowrap">凭证号</TableHead>
                    <TableHead className="whitespace-nowrap">凭证状态</TableHead>
                    <TableHead className="whitespace-nowrap">关联单号</TableHead>
                    <TableHead className="whitespace-nowrap">下推时间</TableHead>
                    <TableHead className="whitespace-nowrap">下推人</TableHead>
                    <TableHead className="whitespace-nowrap">原因</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {app.accrualDocuments.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="whitespace-nowrap font-mono text-xs">
                        {doc.accrualDocNo}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={cn("font-normal", operationTypeStyles[doc.operationType])}
                        >
                          {doc.operationType}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "whitespace-nowrap font-mono tabular-nums",
                          doc.amount < 0 && "text-destructive",
                        )}
                      >
                        {formatMoney(doc.amount)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">
                        {doc.accountingPeriod}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={cn("font-normal", pushStatusStyles[doc.pushStatus])}
                        >
                          {doc.pushStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {doc.operationType === "计提" ? (
                          <Badge
                            variant="outline"
                            className={cn("font-normal", reversalStatusStyles[doc.reversalStatus])}
                          >
                            {doc.reversalStatus}
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">
                        {doc.voucherNo || "待回写"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {doc.voucherStatus ? (
                          <VoucherStatusBadge status={doc.voucherStatus} />
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">
                        {doc.relatedDocNo || doc.reversalDocNo || doc.kingdeeBizNo || "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums">
                        {doc.pushedAt}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">{doc.pushedBy}</TableCell>
                      <TableCell className="max-w-[140px] truncate text-muted-foreground">
                        {doc.reason || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        )}

        <SectionCard title="关联单据">
          <FieldGrid cols={4}>
            <Field label="付款金额" money valueAlign="left">
              {formatMoney(app.paymentAmount)}
            </Field>
            <Field label="付款单号">{app.paymentNo || null}</Field>
            <Field label="报销金额" money valueAlign="left">
              {formatMoney(app.reimburseAmount)}
            </Field>
            <Field label="报销单号">{app.reimburseNo || null}</Field>
          </FieldGrid>
        </SectionCard>

        <section className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center gap-2 border-b bg-muted/30 px-5 py-3">
            <span className="h-4 w-1 rounded-full bg-primary" />
            <h3 className="text-sm font-semibold">操作日志</h3>
          </div>
          {app.operationLogs.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              暂无操作记录
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-center">操作人</TableHead>
                    <TableHead className="text-center">操作时间</TableHead>
                    <TableHead className="text-center">操作</TableHead>
                    <TableHead className="text-center">备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {app.operationLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-center">{log.operator}</TableCell>
                      <TableCell className="text-center font-mono text-sm tabular-nums">
                        {log.time}
                      </TableCell>
                      <TableCell className="text-center">{log.action}</TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {log.remark || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>

      <AccrualAdjustmentDialog
        application={app}
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        onSubmit={(input) => submitAccrualAdjustment(app.id, input)}
      />
    </div>
  )
}
