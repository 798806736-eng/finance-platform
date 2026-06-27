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
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Send, RefreshCw, Paperclip } from "lucide-react"

export default function ReimbursementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { reimbursements, pushReimbursement } = useFinance()
  const r = reimbursements.find((x) => x.id === id)

  if (!r) return notFound()

  const canPush = r.status === "审核中" || r.pushStatus === "下推失败"
  const detailAmountExclTax = r.details.reduce((s, d) => s + d.amountExclTax, 0)
  const detailTaxAmount = r.details.reduce((s, d) => s + d.taxAmount, 0)

  const actions = canPush ? (
    <Button size="sm" onClick={() => pushReimbursement(r.id)}>
      {r.pushStatus === "下推失败" ? (
        <RefreshCw className="mr-1.5 h-4 w-4" />
      ) : (
        <Send className="mr-1.5 h-4 w-4" />
      )}
      {r.pushStatus === "下推失败" ? "重新下推金蝶" : "下推金蝶"}
    </Button>
  ) : null

  return (
    <div className="pb-8">
      <DetailHeader
        title={`费用报销单 ${r.reimburseNo}`}
        subtitle={`创建于 ${r.createdDate} · 来源 ${r.source}`}
        badges={
          <div className="flex items-center gap-1.5">
            <DocStatusBadge status={r.status} />
            <PushStatusBadge status={r.pushStatus} />
          </div>
        }
        actions={actions}
      />

      <div className="space-y-5 p-6">
        {r.pushStatus === "下推失败" && r.pushError && <PushErrorAlert reason={r.pushError} />}

        <div className="grid grid-cols-2 gap-4 rounded-lg border bg-card p-5 sm:grid-cols-4">
          <div>
            <div className="text-xs text-muted-foreground">报销金额</div>
            <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-primary">
              {formatMoney(r.reimburseAmount)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">已付款金额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(r.paidAmount)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">已报销金额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(r.reimbursedAmount)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">消耗金额</div>
            <div className="mt-1 font-mono text-sm font-medium tabular-nums">
              {formatMoney(r.consumedAmount)}
            </div>
          </div>
        </div>

        <SectionCard title="单据主信息">
          <FieldGrid cols={4}>
            <Field label="报销单号">{r.reimburseNo}</Field>
            <Field label="单据状态">
              <DocStatusBadge status={r.status} />
            </Field>
            <Field label="公司简称">{r.companyShortName}</Field>
            <Field label="往来单位类型">{r.counterpartyType}</Field>
            <Field label="往来方">{r.counterparty}</Field>
            <Field label="报销金额" money valueAlign="left">
              {formatMoney(r.reimburseAmount)}
            </Field>
            <Field label="支付方式">{r.payMethod}</Field>
            <Field label="已付款金额" money valueAlign="left">
              {formatMoney(r.paidAmount)}
            </Field>
            <Field label="已报销金额" money valueAlign="left">
              {formatMoney(r.reimbursedAmount)}
            </Field>
            <Field label="消耗金额" money valueAlign="left">
              {formatMoney(r.consumedAmount)}
            </Field>
            <Field label="经办人">{r.handler}</Field>
            <Field label="创建日期">{r.createdDate}</Field>
            <Field label="凭证号">{r.voucherNo || null}</Field>
            <Field label="凭证状态">
              <VoucherStatusBadge status={r.voucherStatus} />
            </Field>
            <Field label="单据来源">{r.source}</Field>
          </FieldGrid>
          <div className="mt-4 border-t pt-4">
            <div className="mb-1.5 text-xs text-muted-foreground">发票附件</div>
            {r.invoiceAttachments.length === 0 ? (
              <span className="text-sm text-muted-foreground/50">无附件</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {r.invoiceAttachments.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1 text-xs"
                  >
                    <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        <section className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold">明细</h3>
              <Badge variant="secondary">{r.details.length} 行</Badge>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>
                不含税合计：
                <span className="ml-1 font-mono font-semibold text-foreground">
                  {formatMoney(detailAmountExclTax)}
                </span>
              </span>
              <span>
                税额合计：
                <span className="ml-1 font-mono font-semibold text-foreground">
                  {formatMoney(detailTaxAmount)}
                </span>
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="whitespace-nowrap">费用项目</TableHead>
                  <TableHead className="whitespace-nowrap">发票类型</TableHead>
                  <TableHead className="whitespace-nowrap">税率</TableHead>
                  <TableHead className="whitespace-nowrap">不含税金额</TableHead>
                  <TableHead className="whitespace-nowrap">税额</TableHead>
                  <TableHead className="whitespace-nowrap">归属部门</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {r.details.map((d, i) => (
                  <TableRow key={i}>
                    <TableCell className="whitespace-nowrap">{d.expenseItem}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{d.invoiceType}</TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">{d.taxRate}</TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums">
                      {formatMoney(d.amountExclTax)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono tabular-nums">
                      {formatMoney(d.taxAmount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {d.department}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </div>
  )
}
