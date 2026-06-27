"use client"

import type { ReactNode } from "react"
import {
  useState,
  useCallback,
} from "react"
import {
  Search,
  Download,
  SlidersHorizontal,
  Plus,
  X,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ColumnOption {
  key: string
  label: string
  type?: "string" | "number" | "date"
  scope?: "main" | "detail"
}

export type FilterOperator =
  | "eq"
  | "neq"
  | "contains"
  | "not_contains"
  | "empty"
  | "not_empty"

const OPERATOR_LABELS: Record<FilterOperator, string> = {
  eq: "等于",
  neq: "不等于",
  contains: "包含",
  not_contains: "不包含",
  empty: "为空",
  not_empty: "不为空",
}
const ALL_OPERATORS: FilterOperator[] = [
  "eq",
  "neq",
  "contains",
  "not_contains",
  "empty",
  "not_empty",
]
const VALUE_LESS_OPS: FilterOperator[] = ["empty", "not_empty"]

export interface AdvancedFilterRow {
  id: string
  field: string
  operator: FilterOperator
  value: string
}

// ─── PageHeader ──────────────────────────────────────────────────────────────

export function PageHeader({
  title,
  desc,
  children,
}: {
  title: string
  desc?: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted-foreground">{desc}</p>}
      </div>
      {children}
    </div>
  )
}

// ─── Sortable column row ──────────────────────────────────────────────────────

function SortableColumnRow({
  col,
  checked,
  onToggle,
}: {
  col: ColumnOption
  checked: boolean
  onToggle: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: col.key })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-muted/50"
    >
      <button
        {...listeners}
        {...attributes}
        className="cursor-grab touch-none text-muted-foreground/50 hover:text-muted-foreground"
        aria-label="拖动排序"
        tabIndex={-1}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <Checkbox
        id={`col-${col.key}`}
        checked={checked}
        onCheckedChange={onToggle}
      />
      <label
        htmlFor={`col-${col.key}`}
        className="flex-1 cursor-pointer select-none"
      >
        {col.label}
      </label>
    </div>
  )
}

// ─── AdvancedFilterPanel ─────────────────────────────────────────────────────

function AdvancedFilterPanel({
  columns,
  filters,
  onFiltersChange,
  onClose,
}: {
  columns: ColumnOption[]
  filters: AdvancedFilterRow[]
  onFiltersChange: (rows: AdvancedFilterRow[]) => void
  onClose: () => void
}) {
  const addRow = () => {
    onFiltersChange([
      ...filters,
      {
        id: Math.random().toString(36).slice(2),
        field: columns[0]?.key ?? "",
        operator: "contains",
        value: "",
      },
    ])
  }

  const updateRow = (id: string, patch: Partial<AdvancedFilterRow>) => {
    onFiltersChange(
      filters.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    )
  }

  const removeRow = (id: string) => {
    onFiltersChange(filters.filter((r) => r.id !== id))
  }

  const clearAll = () => {
    onFiltersChange([])
    onClose()
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between border-b pb-3">
        <span className="text-sm font-semibold">高级筛选</span>
        {filters.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs text-muted-foreground transition-colors hover:text-destructive"
          >
            清除全部
          </button>
        )}
      </div>

      {filters.length === 0 ? (
        <div className="flex min-h-[88px] items-center justify-center rounded-md border border-dashed bg-muted/30 px-4">
          <p className="text-center text-xs text-muted-foreground">
            暂无筛选条件，点击下方按钮添加
          </p>
        </div>
      ) : (
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {filters.map((row) => (
            <div key={row.id} className="flex items-center gap-2">
              <Select
                value={row.field}
                onValueChange={(v) => updateRow(row.id, { field: v ?? row.field })}
              >
                <SelectTrigger className="h-8 w-[132px] shrink-0 text-xs">
                  <SelectValue>
                    {columns.find((c) => c.key === row.field)?.label ?? row.field}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {columns.map((c) => (
                    <SelectItem key={c.key} value={c.key}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={row.operator}
                onValueChange={(v) =>
                  updateRow(row.id, {
                    operator: (v ?? row.operator) as FilterOperator,
                    value: VALUE_LESS_OPS.includes(v as FilterOperator)
                      ? ""
                      : row.value,
                  })
                }
              >
                <SelectTrigger className="h-8 w-[108px] shrink-0 text-xs">
                  <SelectValue>
                    {OPERATOR_LABELS[row.operator]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ALL_OPERATORS.map((op) => (
                    <SelectItem key={op} value={op}>
                      {OPERATOR_LABELS[op]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {!VALUE_LESS_OPS.includes(row.operator) ? (
                <Input
                  value={row.value}
                  onChange={(e) => updateRow(row.id, { value: e.target.value })}
                  placeholder="输入值…"
                  className="h-8 min-w-0 flex-1 text-xs"
                />
              ) : (
                <div className="h-8 min-w-0 flex-1 rounded-md border border-dashed border-border bg-muted/30" />
              )}

              <button
                type="button"
                onClick={() => removeRow(row.id)}
                className="shrink-0 rounded p-1 text-muted-foreground/60 transition-colors hover:bg-muted hover:text-destructive"
                aria-label="删除条件"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t pt-3">
        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={addRow}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          添加条件
        </Button>
        <Button size="sm" className="h-8 text-xs" onClick={onClose}>
          完成
        </Button>
      </div>
    </div>
  )
}

// ─── ListToolbar ──────────────────────────────────────────────────────────────

export function ListToolbar({
  search,
  onSearch,
  searchPlaceholder = "搜索单号…",
  statusValue,
  onStatusChange,
  statusOptions,
  columns = [],
  visibleColumns = {},
  onToggleColumn,
  columnOrder,
  onColumnOrderChange,
  advancedFilters,
  onAdvancedFiltersChange,
  extraFilter,
  totalCount,
  filteredCount,
}: {
  search: string
  onSearch: (v: string) => void
  searchPlaceholder?: string
  statusValue?: string
  onStatusChange?: (v: string) => void
  statusOptions?: { value: string; label: string }[]
  columns?: ColumnOption[]
  visibleColumns?: Record<string, boolean>
  onToggleColumn?: (key: string) => void
  columnOrder?: string[]
  onColumnOrderChange?: (order: string[]) => void
  advancedFilters?: AdvancedFilterRow[]
  onAdvancedFiltersChange?: (rows: AdvancedFilterRow[]) => void
  extraFilter?: ReactNode
  totalCount?: number
  filteredCount?: number
}) {
  const [exportOpen, setExportOpen] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [colOpen, setColOpen] = useState(false)

  const activeFilterCount = advancedFilters?.length ?? 0

  // DnD sensors
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const orderedColumns = columnOrder
    ? columnOrder.map((k) => columns.find((c) => c.key === k)!).filter(Boolean)
    : columns

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return
      const oldOrder = columnOrder ?? columns.map((c) => c.key)
      const oldIdx = oldOrder.indexOf(active.id as string)
      const newIdx = oldOrder.indexOf(over.id as string)
      onColumnOrderChange?.(arrayMove(oldOrder, oldIdx, newIdx))
    },
    [columnOrder, columns, onColumnOrderChange],
  )

  return (
    <div className="space-y-2">
      {/* Main toolbar row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Quick search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 w-56 pl-8 text-sm"
          />
        </div>

        {/* Status select */}
        {statusOptions && onStatusChange && (
          <Select
            value={statusValue}
            onValueChange={(v) => onStatusChange(v ?? "all")}
          >
            <SelectTrigger className="h-9 w-32">
              <SelectValue>
                {statusOptions.find((o) => o.value === statusValue)?.label ?? "单据状态"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {extraFilter}

        {/* Advanced filter trigger */}
        {onAdvancedFiltersChange && (
          <Popover open={advancedOpen} onOpenChange={setAdvancedOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant={activeFilterCount > 0 ? "default" : "outline"}
                  size="sm"
                  className="h-9 gap-1.5"
                >
                  <Filter className="h-3.5 w-3.5" />
                  高级筛选
                  {activeFilterCount > 0 && (
                    <Badge className="ml-0.5 h-4 min-w-4 rounded-full px-1 text-[10px] leading-none">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              }
            />
            <PopoverContent
              align="start"
              sideOffset={6}
              className="w-[560px] max-w-[calc(100vw-2rem)] overflow-hidden p-4"
            >
              <AdvancedFilterPanel
                columns={columns}
                filters={advancedFilters ?? []}
                onFiltersChange={onAdvancedFiltersChange}
                onClose={() => setAdvancedOpen(false)}
              />
            </PopoverContent>
          </Popover>
        )}

        {/* Right side */}
        <div className="ml-auto flex items-center gap-2">
          {/* Column customizer */}
          {columns.length > 0 && onToggleColumn && (
            <Popover open={colOpen} onOpenChange={setColOpen}>
              <PopoverTrigger
                render={
                  <Button variant="outline" size="sm" className="h-9">
                    <SlidersHorizontal className="mr-1.5 h-4 w-4" />
                    自定义列
                  </Button>
                }
              />
              <PopoverContent align="end" className="w-56 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    显示字段 · 拖动调整顺序
                  </span>
                  <button
                    className="text-xs text-primary hover:underline"
                    onClick={() => {
                      const allKeys = columns.map((c) => c.key)
                      allKeys.forEach((k) => {
                        if (!(visibleColumns[k] ?? true)) onToggleColumn(k)
                      })
                    }}
                  >
                    全选
                  </button>
                </div>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={orderedColumns.map((c) => c.key)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="max-h-72 overflow-y-auto">
                      {orderedColumns.map((c) => (
                        <SortableColumnRow
                          key={c.key}
                          col={c}
                          checked={visibleColumns[c.key] ?? true}
                          onToggle={() => onToggleColumn(c.key)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </PopoverContent>
            </Popover>
          )}

          {/* Export */}
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => setExportOpen(true)}
          >
            <Download className="mr-1.5 h-4 w-4" />
            导出 Excel
          </Button>
        </div>
      </div>

      {/* Active advanced filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">已筛选：</span>
          {advancedFilters!.map((row) => {
            const colLabel = columns.find((c) => c.key === row.field)?.label ?? row.field
            const opLabel = OPERATOR_LABELS[row.operator]
            const chip = VALUE_LESS_OPS.includes(row.operator)
              ? `${colLabel} ${opLabel}`
              : `${colLabel} ${opLabel} "${row.value}"`
            return (
              <Badge
                key={row.id}
                variant="secondary"
                className="h-6 gap-1 pl-2 pr-1 text-xs font-normal"
              >
                {chip}
                <button
                  onClick={() =>
                    onAdvancedFiltersChange!(
                      advancedFilters!.filter((r) => r.id !== row.id),
                    )
                  }
                  className="ml-0.5 rounded-full p-0.5 hover:bg-muted"
                  aria-label="移除此筛选"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )
          })}
        </div>
      )}

      {/* Export dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>导出 Excel</DialogTitle>
            <DialogDescription>请选择导出范围</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <button
              className="flex w-full items-start gap-3 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/60 hover:bg-accent/40"
              onClick={() => setExportOpen(false)}
            >
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary">
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>
              <div>
                <div className="text-sm font-medium">导出筛选后的数据</div>
                <div className="text-xs text-muted-foreground">
                  仅导出当前筛选条件下的 {filteredCount ?? "—"} 条记录
                </div>
              </div>
            </button>
            <button
              className="flex w-full items-start gap-3 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/60 hover:bg-accent/40"
              onClick={() => setExportOpen(false)}
            >
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-border" />
              <div>
                <div className="text-sm font-medium">导出全部数据</div>
                <div className="text-xs text-muted-foreground">
                  导出数据库中全部 {totalCount ?? "—"} 条记录（忽略当前筛选）
                </div>
              </div>
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            原型演示环境不实际生成文件，正式环境将下载 .xlsx 文件。
          </p>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export function ListPagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  total: number
  page: number
  pageSize: number
  onPageChange: (p: number) => void
  onPageSizeChange?: (s: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted-foreground">
        第 {start}–{end} 条，共 {total} 条
      </p>
      <div className="flex items-center gap-2">
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Label className="text-xs">每页</Label>
            <Select
              value={String(pageSize)}
              onValueChange={(v) => {
                onPageSizeChange(Number(v ?? pageSize))
                onPageChange(1)
              }}
            >
              <SelectTrigger className="h-7 w-16 text-xs">
                <SelectValue>{pageSize}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {[10, 20, 50, 100].map((s) => (
                  <SelectItem key={s} value={String(s)}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
        )}

        <Separator orientation="vertical" className="h-5" />

        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(1)}
            aria-label="第一页"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="上一页"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Page number pills */}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .reduce<(number | "…")[]>((acc, p, idx, arr) => {
              if (idx > 0 && (arr[idx - 1] as number) + 1 < p) acc.push("…")
              acc.push(p)
              return acc
            }, [])
            .map((p, i) =>
              p === "…" ? (
                <span key={`ellipsis-${i}`} className="px-1 text-xs text-muted-foreground">
                  …
                </span>
              ) : (
                <Button
                  key={p}
                  variant={p === page ? "default" : "ghost"}
                  size="icon-sm"
                  onClick={() => onPageChange(p as number)}
                  className="h-7 min-w-7 text-xs"
                >
                  {p}
                </Button>
              ),
            )}

          <Button
            variant="ghost"
            size="icon-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="下一页"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(totalPages)}
            aria-label="最后一页"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
