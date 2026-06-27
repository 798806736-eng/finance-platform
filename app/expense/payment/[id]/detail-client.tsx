"use client"

import { use } from "react"
import { notFound } from "next/navigation"
import { useFinance } from "@/lib/finance-context"
import { formatMoney } from "@/lib/format"
import {
  DocStatusBadge,
  VoucherStatusBadge,
  PushStatusBadge,
} from "@/components/status-badge"
import { DetailHeader, PushErrorAlert } from "@/components/detail-header"
import { SectionCard, FieldGrid, Field } from "@/components/detail-blocks"
import { PaymentActions } from "@/components/payment-actions"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default function PaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { payments } = useFinance()
  const p = payments.find((x) => x.id === id)
  if (!p) return notFound()

  const detailTaxTotal = p.details.reduce((s, d) => s + d.taxAmount, 0)
  const detailPaymentTotal = p.details.reduce((s, d) => s + d.paymentAmount, 0)

  return (
    <div className="pb-8">
      <DetailHeader
        title={`费用付款单 ${p.paymentNo}`}
        subtitle={`创建于 ${p.createdDate} · 来源 ${p.source}`}
        badges={
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="font-normal">
              {p.docType}
            </Badge>
            <DocStatusBadge status={p.status} />
            <PushStatusBadge status={p.pushStatus} />
          </div>
        }
        actions={<PaymentActions payment={p} size="sm" />}
      />

      <div className="space-y-5 p-6">
        {p.pushStatus === "下推失败" && p.pushError && <PushErrorAlert reason={p.pushError} />}

        <div className="grid grid-cols-2 gap-4 rounded-lg border bg-card p-5 sm:grid-cols-4">
          <div>
            <div className="text-xs text-muted-foreground">付款金额</div>
            <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-primary">
              {formatMoney(p.totalPaymentAmount)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">不含税金额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(p.amountExclTax)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">付款日期</div>
            <div className="mt-1 text-sm font-medium">{p.paymentDate}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">收款方</div>
            <div className="mt-1 text-sm font-medium">{p.receiver}</div>
          </div>
        </div>

        <SectionCard title="单据主信息">
          <FieldGrid cols={4}>
            <Field label="付款单号">{p.paymentNo}</Field>
            <Field label="单据类型">{p.docType}</Field>
            <Field label="单据状态">
              <DocStatusBadge status={p.status} />
            </Field>
            <Field label="付款方式">{p.paymentMethod}</Field>
            <Field label="需求人">{p.requester}</Field>
            <Field label="往来单位类型">{p.counterpartyType}</Field>
            <Field label="往来方">{p.counterparty}</Field>
            <Field label="公司简称">{p.companyShortName}</Field>
            <Field label="费用名称">{p.expenseName}</Field>
            <Field label="币种">{p.currency}</Field>
            <Field label="不含税金额" money valueAlign="left">
              {formatMoney(p.amountExclTax)}
            </Field>
            <Field label="付款金额" money valueAlign="left">
              {formatMoney(p.totalPaymentAmount)}
            </Field>
            <Field label="付款日期">{p.paymentDate}</Field>
            <Field label="收款单位类型">{p.receiverType}</Field>
            <Field label="收款方">{p.receiver}</Field>
            <Field label="收款银行">{p.receivingBank}</Field>
            <Field label="收款账号">{p.receivingAccount}</Field>
            <Field label="联行号">{p.cnaps}</Field>
            <Field label="客户">{p.customer || null}</Field>
            <Field label="来票形式">{p.invoiceForm}</Field>
            <Field label="创建日期">{p.createdDate}</Field>
            <Field label="关联申请单号">{p.relatedApplyNo || null}</Field>
            <Field label="凭证号">{p.voucherNo || null}</Field>
            <Field label="凭证状态">
              <VoucherStatusBadge status={p.voucherStatus} />
            </Field>
            <Field label="单据来源">{p.source}</Field>
            <Field label="付款账号">{p.payAccount}</Field>
          </FieldGrid>
        </SectionCard>

        <section className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold">明细</h3>
              <Badge variant="secondary">{p.details.length} 行</Badge>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>
                税额合计：
                <span className="ml-1 font-mono font-semibold text-foreground">
                  {formatMoney(detailTaxTotal)}
                </span>
              </span>
              <span>
                明细合计：
                <span className="ml-1 font-mono font-semibold text-foreground">
                  {formatMoney(detailPaymentTotal)}
                </span>
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="whitespace-nowrap">经办人</TableHead>
                  <TableHead className="whitespace-nowrap">不含税金额</TableHead>
                  <TableHead className="whitespace-nowrap">税率</TableHead>
                  <TableHead className="whitespace-nowrap">税额</TableHead>
                  <TableHead className="whitespace-nowrap">付款金额</TableHead>
                  <TableHead className="whitespace-nowrap">发票类型</TableHead>
                  <TableHead className="whitespace-nowrap">支付方式</TableHead>
                  <TableHead className="whitespace-nowrap">归属部门</TableHead>
                  <TableHead className="whitespace-nowrap">费用项目</TableHead>
                  <TableHead className="whitespace-nowrap">信息流投流方式</TableHead>
                  <TableHead className="whitespace-nowrap">研发项目</TableHead>
                  <TableHead className="whitespace-nowrap">研发项目集</TableHead>
                  <TableHead className="whitespace-nowrap">汇款码</TableHead>
                  <TableHead className="whitespace-nowrap">备注</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.details.map((d, i) => (
                  <TableRow key={i}>
                    <TableCell className="whitespace-nowrap">{d.handler}</TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums">
                      {formatMoney(d.amountExclTax)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">{d.taxRate}</TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums">
                      {formatMoney(d.taxAmount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums font-medium">
                      {formatMoney(d.paymentAmount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{d.invoiceType}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.payChannel}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.department}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{d.expenseItem}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.flowPlacementMethod}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.rdProject}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.rdProjectSet}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs">
                      {d.remitCode}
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

        <section className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center gap-2 border-b bg-muted/30 px-5 py-3">
            <span className="h-4 w-1 rounded-full bg-primary" />
            <h3 className="text-sm font-semibold">审批日志</h3>
            <Badge variant="secondary">{p.approvalLogs.length} 条</Badge>
          </div>
          {p.approvalLogs.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              暂无审批记录
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-center">审批人</TableHead>
                    <TableHead className="text-center">审批人角色</TableHead>
                    <TableHead className="text-center">审批时间</TableHead>
                    <TableHead className="text-center">操作</TableHead>
                    <TableHead className="text-center">备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {p.approvalLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-center">{log.approver}</TableCell>
                      <TableCell className="text-center">{log.role}</TableCell>
                      <TableCell className="text-center font-mono text-sm tabular-nums">
                        {log.time}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={
                            log.action === "驳回"
                              ? "text-destructive"
                              : log.action === "通过"
                                ? "text-emerald-600"
                                : "text-primary"
                          }
                        >
                          {log.action}
                        </span>
                      </TableCell>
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
    </div>
  )
}
