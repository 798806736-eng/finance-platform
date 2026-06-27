"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useFinance } from "@/lib/finance-context"
import { DocStatusBadge, VoucherStatusBadge } from "@/components/status-badge"
import {
  PageHeader,
  ListToolbar,
  ListPagination,
  type AdvancedFilterRow,
} from "@/components/list-toolbar"
import { EmptyState } from "@/components/empty-state"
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
import type { ExpensePayment, PaymentDetail } from "@/lib/types"
import {
  PAYMENT_COLUMNS,
  PAYMENT_DEFAULT_VISIBLE,
  getPaymentFilterValue,
  getPaymentMainCellDisplay,
  getPaymentDetailCellDisplay,
  isPaymentDetailColumn,
} from "@/lib/payment-list"

const STATUS_OPTIONS = [
  { value: "all", label: "全部状态" },
  { value: "审核中", label: "审核中" },
  { value: "已完成", label: "已完成" },
  { value: "已关闭", label: "已关闭" },
]

const PAGE_SIZE_DEFAULT = 20

function matchesFilter(value: string, row: AdvancedFilterRow): boolean {
  const v = value.toLowerCase()
  const fv = row.value.toLowerCase()
  switch (row.operator) {
    case "eq":
      return v === fv
    case "neq":
      return v !== fv
    case "contains":
      return v.includes(fv)
    case "not_contains":
      return !v.includes(fv)
    case "empty":
      return !value.trim()
    case "not_empty":
      return !!value.trim()
    default:
      return true
  }
}

type ExpandedRow = {
  payment: ExpensePayment
  detail: PaymentDetail | null
  detailIndex: number
  rowSpan: number
}

function expandPayments(payments: ExpensePayment[]): ExpandedRow[] {
  return payments.flatMap((payment): ExpandedRow[] => {
    const rowSpan = Math.max(payment.details.length, 1)
    if (payment.details.length === 0) {
      return [{ payment, detail: null, detailIndex: 0, rowSpan: 1 }]
    }
    return payment.details.map((detail, detailIndex) => ({
      payment,
      detail,
      detailIndex,
      rowSpan,
    }))
  })
}

export default function PaymentListPage() {
  const router = useRouter()
  const { payments } = useFinance()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [visible, setVisible] = useState<Record<string, boolean>>({
    ...PAYMENT_DEFAULT_VISIBLE,
  })
  const [colOrder, setColOrder] = useState<string[]>(PAYMENT_COLUMNS.map((c) => c.key))
  const [advFilters, setAdvFilters] = useState<AdvancedFilterRow[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DEFAULT)

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      const matchSearch =
        !search ||
        [
          p.paymentNo,
          p.counterparty,
          p.requester,
          p.receiver,
          p.relatedApplyNo,
          p.expenseName,
          ...p.details.map((d) => d.handler),
        ].some((v) => v.toLowerCase().includes(search.toLowerCase()))
      const matchStatus = status === "all" || p.status === status
      const matchAdv = advFilters.every((f) =>
        matchesFilter(getPaymentFilterValue(p, f.field), f),
      )
      return matchSearch && matchStatus && matchAdv
    })
  }, [payments, search, status, advFilters])

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  const expandedRows = useMemo(() => expandPayments(paged), [paged])

  const show = (k: string) => visible[k] ?? false
  const orderedCols = colOrder.map((k) => PAYMENT_COLUMNS.find((c) => c.key === k)!).filter(Boolean)

  const handleSearch = (v: string) => {
    setSearch(v)
    setPage(1)
  }
  const handleStatus = (v: string) => {
    setStatus(v)
    setPage(1)
  }
  const handleAdvFilters = (rows: AdvancedFilterRow[]) => {
    setAdvFilters(rows)
    setPage(1)
  }

  function renderMainCell(payment: ExpensePayment, colKey: string) {
    if (colKey === "status") {
      return <DocStatusBadge status={payment.status} />
    }
    if (colKey === "voucherStatus") {
      return <VoucherStatusBadge status={payment.voucherStatus} />
    }
    if (colKey === "docType") {
      return (
        <Badge variant="outline" className="font-normal">
          {payment.docType}
        </Badge>
      )
    }
    const { text, isMoney } = getPaymentMainCellDisplay(payment, colKey)
    if (colKey === "paymentNo") {
      return <span className="font-medium text-primary">{text}</span>
    }
    return (
      <span
        className={
          isMoney
            ? "font-mono tabular-nums"
            : colKey === "companyShortName" ||
                colKey === "createdDate" ||
                colKey === "paymentDate" ||
                colKey === "relatedApplyNo"
              ? "text-muted-foreground"
              : undefined
        }
      >
        {text}
      </span>
    )
  }

  function renderDetailCell(detail: PaymentDetail, colKey: string) {
    const { text, isMoney } = getPaymentDetailCellDisplay(detail, colKey)
    return <span className={isMoney ? "font-mono tabular-nums" : undefined}>{text}</span>
  }

  function renderCell(row: ExpandedRow, colKey: string) {
    const isFirstDetailRow = row.detailIndex === 0

    if (isPaymentDetailColumn(colKey)) {
      if (!row.detail) return null
      return renderDetailCell(row.detail, colKey)
    }

    if (!isFirstDetailRow) return null
    return renderMainCell(row.payment, colKey)
  }

  return (
    <div className="space-y-4 p-6">
      <PageHeader title="费用付款单" />
      <ListToolbar
        search={search}
        onSearch={handleSearch}
        searchPlaceholder="搜索付款单号、往来方…"
        statusValue={status}
        onStatusChange={handleStatus}
        statusOptions={STATUS_OPTIONS}
        columns={PAYMENT_COLUMNS}
        visibleColumns={visible}
        onToggleColumn={(k) => setVisible((p) => ({ ...p, [k]: !show(k) }))}
        columnOrder={colOrder}
        onColumnOrderChange={setColOrder}
        advancedFilters={advFilters}
        onAdvancedFiltersChange={handleAdvFilters}
        totalCount={payments.length}
        filteredCount={filtered.length}
      />

      <div className="rounded-lg border bg-card">
        {paged.length === 0 ? (
          <EmptyState message="没有符合条件的费用付款单" />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  {orderedCols.map((col) => {
                    if (!show(col.key)) return null
                    const alignRight = col.type === "number"
                    return (
                      <TableHead
                        key={col.key}
                        className={`whitespace-nowrap${alignRight ? " text-right" : ""}`}
                      >
                        {col.label}
                      </TableHead>
                    )
                  })}
                  <TableHead className="sticky right-0 whitespace-nowrap bg-muted/40 text-center shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)]">
                    操作
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expandedRows.map((row) => {
                  const isFirstDetailRow = row.detailIndex === 0
                  const rowKey = `${row.payment.id}-${row.detailIndex}`

                  return (
                    <TableRow
                      key={rowKey}
                      className="cursor-pointer hover:bg-muted/30"
                      onClick={() => router.push(`/expense/payment/${row.payment.id}`)}
                    >
                      {orderedCols.map((col) => {
                        if (!show(col.key)) return null
                        const isDetailCol = isPaymentDetailColumn(col.key)
                        const alignRight = col.type === "number"

                        if (!isDetailCol && !isFirstDetailRow) {
                          return null
                        }

                        return (
                          <TableCell
                            key={col.key}
                            rowSpan={
                              !isDetailCol && isFirstDetailRow ? row.rowSpan : undefined
                            }
                            className={`whitespace-nowrap align-top${alignRight ? " text-right" : ""}${!isDetailCol && isFirstDetailRow && row.rowSpan > 1 ? " border-b border-border/30" : ""}`}
                            onClick={
                              col.key === "paymentNo"
                                ? (e) => {
                                    e.stopPropagation()
                                    router.push(`/expense/payment/${row.payment.id}`)
                                  }
                                : undefined
                            }
                          >
                            {renderCell(row, col.key)}
                          </TableCell>
                        )
                      })}
                      {isFirstDetailRow && (
                        <TableCell
                          rowSpan={row.rowSpan}
                          className="sticky right-0 align-top bg-card text-center shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)] group-hover:bg-muted/30"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <PaymentActions payment={row.payment} />
                        </TableCell>
                      )}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <ListPagination
        total={filtered.length}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(s) => {
          setPageSize(s)
          setPage(1)
        }}
      />
    </div>
  )
}
