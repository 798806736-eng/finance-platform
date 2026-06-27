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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ExpenseReimbursement, ReimbursementDetail } from "@/lib/types"
import {
  REIMBURSEMENT_COLUMNS,
  REIMBURSEMENT_DEFAULT_VISIBLE,
  getReimbursementFilterValue,
  getReimbursementMainCellDisplay,
  getReimbursementDetailCellDisplay,
  isReimbursementDetailColumn,
} from "@/lib/reimbursement-list"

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
  reimbursement: ExpenseReimbursement
  detail: ReimbursementDetail | null
  detailIndex: number
  rowSpan: number
}

function expandReimbursements(reimbursements: ExpenseReimbursement[]): ExpandedRow[] {
  return reimbursements.flatMap((reimbursement): ExpandedRow[] => {
    const rowSpan = Math.max(reimbursement.details.length, 1)
    if (reimbursement.details.length === 0) {
      return [{ reimbursement, detail: null, detailIndex: 0, rowSpan: 1 }]
    }
    return reimbursement.details.map((detail, detailIndex) => ({
      reimbursement,
      detail,
      detailIndex,
      rowSpan,
    }))
  })
}

export default function ReimbursementListPage() {
  const router = useRouter()
  const { reimbursements } = useFinance()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [visible, setVisible] = useState<Record<string, boolean>>({
    ...REIMBURSEMENT_DEFAULT_VISIBLE,
  })
  const [colOrder, setColOrder] = useState<string[]>(
    REIMBURSEMENT_COLUMNS.map((c) => c.key),
  )
  const [advFilters, setAdvFilters] = useState<AdvancedFilterRow[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DEFAULT)

  const filtered = useMemo(() => {
    return reimbursements.filter((r) => {
      const matchSearch =
        !search ||
        [
          r.reimburseNo,
          r.counterparty,
          r.handler,
          r.companyShortName,
          ...r.details.map((d) => d.expenseItem),
          ...r.details.map((d) => d.department),
        ].some((v) => v.toLowerCase().includes(search.toLowerCase()))
      const matchStatus = status === "all" || r.status === status
      const matchAdv = advFilters.every((f) =>
        matchesFilter(getReimbursementFilterValue(r, f.field), f),
      )
      return matchSearch && matchStatus && matchAdv
    })
  }, [reimbursements, search, status, advFilters])

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  const expandedRows = useMemo(() => expandReimbursements(paged), [paged])

  const show = (k: string) => visible[k] ?? false
  const orderedCols = colOrder
    .map((k) => REIMBURSEMENT_COLUMNS.find((c) => c.key === k)!)
    .filter(Boolean)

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

  function renderMainCell(reimbursement: ExpenseReimbursement, colKey: string) {
    if (colKey === "status") {
      return <DocStatusBadge status={reimbursement.status} />
    }
    if (colKey === "voucherStatus") {
      return <VoucherStatusBadge status={reimbursement.voucherStatus} />
    }
    const { text, isMoney } = getReimbursementMainCellDisplay(reimbursement, colKey)
    if (colKey === "reimburseNo") {
      return <span className="font-medium text-primary">{text}</span>
    }
    return (
      <span
        className={
          isMoney
            ? "font-mono tabular-nums"
            : colKey === "companyShortName" ||
                colKey === "createdDate" ||
                colKey === "counterparty"
              ? "text-muted-foreground"
              : undefined
        }
      >
        {text}
      </span>
    )
  }

  function renderDetailCell(detail: ReimbursementDetail, colKey: string) {
    const { text, isMoney } = getReimbursementDetailCellDisplay(detail, colKey)
    return <span className={isMoney ? "font-mono tabular-nums" : undefined}>{text}</span>
  }

  function renderCell(row: ExpandedRow, colKey: string) {
    const isFirstDetailRow = row.detailIndex === 0

    if (isReimbursementDetailColumn(colKey)) {
      if (!row.detail) return null
      return renderDetailCell(row.detail, colKey)
    }

    if (!isFirstDetailRow) return null
    return renderMainCell(row.reimbursement, colKey)
  }

  return (
    <div className="space-y-4 p-6">
      <PageHeader title="费用报销单" />
      <ListToolbar
        search={search}
        onSearch={handleSearch}
        searchPlaceholder="搜索报销单号、往来方…"
        statusValue={status}
        onStatusChange={handleStatus}
        statusOptions={STATUS_OPTIONS}
        columns={REIMBURSEMENT_COLUMNS}
        visibleColumns={visible}
        onToggleColumn={(k) => setVisible((p) => ({ ...p, [k]: !show(k) }))}
        columnOrder={colOrder}
        onColumnOrderChange={setColOrder}
        advancedFilters={advFilters}
        onAdvancedFiltersChange={handleAdvFilters}
        totalCount={reimbursements.length}
        filteredCount={filtered.length}
      />

      <div className="rounded-lg border bg-card">
        {paged.length === 0 ? (
          <EmptyState message="没有符合条件的费用报销单" />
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {expandedRows.map((row) => {
                  const isFirstDetailRow = row.detailIndex === 0
                  const rowKey = `${row.reimbursement.id}-${row.detailIndex}`

                  return (
                    <TableRow
                      key={rowKey}
                      className="cursor-pointer hover:bg-muted/30"
                      onClick={() =>
                        router.push(`/expense/reimbursement/${row.reimbursement.id}`)
                      }
                    >
                      {orderedCols.map((col) => {
                        if (!show(col.key)) return null
                        const isDetailCol = isReimbursementDetailColumn(col.key)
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
                          >
                            {renderCell(row, col.key)}
                          </TableCell>
                        )
                      })}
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
