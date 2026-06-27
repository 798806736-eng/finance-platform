"use client"

import { useMemo, useState } from "react"
import {
  masterData,
  auxData,
  masterCategories,
  auxCategories,
} from "@/lib/mock-data"
import type { BasicDataItem } from "@/lib/types"
import { formatDateTime } from "@/lib/format"
import { PageHeader } from "@/components/list-toolbar"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Field, FieldGrid } from "@/components/detail-blocks"
import { cn } from "@/lib/utils"
import {
  Search,
  Database,
  Layers,
  ChevronRight,
  Pencil,
  Check,
  X,
  Plus,
} from "lucide-react"

type Cat = { key: string; label: string; source: string; syncMethod: string; note?: string }

const auxKeys = new Set(auxCategories.map((c) => c.key))

const emptyCreateForm = { code: "", name: "", expenseName: "" }

export default function BasicDataPage() {
  const [activeKey, setActiveKey] = useState(masterCategories[0].key)
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<BasicDataItem | null>(null)
  const [customAuxData, setCustomAuxData] = useState<Record<string, BasicDataItem[]>>({})
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState(emptyCreateForm)
  const [createError, setCreateError] = useState("")
  // 辅助资料启用状态本地覆盖：key = item.id, value = enabled
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({})

  const toggleEnabled = (item: BasicDataItem) => {
    setEnabledMap((prev) => ({ ...prev, [item.id]: !(prev[item.id] ?? item.enabled) }))
  }
  const isEnabled = (item: BasicDataItem) => enabledMap[item.id] ?? item.enabled
  const isAux = auxKeys.has(activeKey)
  const isExpenseItem = activeKey === "expenseItem"
  const isOrg = activeKey === "org"

  // 组织架构：金蝶编码本地覆盖 Map
  const [kingdeeMap, setKingdeeMap] = useState<Record<string, string>>({})
  // 当前正在编辑的行 id 及临时值
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingVal, setEditingVal] = useState("")

  const getKingdeeCode = (item: BasicDataItem) =>
    kingdeeMap[item.id] !== undefined ? kingdeeMap[item.id] : (item.kingdeeCode ?? "")

  const startEdit = (item: BasicDataItem) => {
    setEditingId(item.id)
    setEditingVal(getKingdeeCode(item))
  }
  const commitEdit = (id: string) => {
    setKingdeeMap((prev) => ({ ...prev, [id]: editingVal.trim() }))
    setEditingId(null)
  }
  const cancelEdit = () => setEditingId(null)

  const activeCat: Cat | undefined =
    masterCategories.find((c) => c.key === activeKey) ??
    auxCategories.find((c) => c.key === activeKey)

  const items = useMemo(() => {
    if (isAux) {
      return [...(auxData[activeKey] ?? []), ...(customAuxData[activeKey] ?? [])]
    }
    return masterData[activeKey] ?? []
  }, [activeKey, isAux, customAuxData])

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          !search ||
          i.name.toLowerCase().includes(search.toLowerCase()) ||
          i.code.toLowerCase().includes(search.toLowerCase()) ||
          (i.expenseName?.toLowerCase().includes(search.toLowerCase()) ?? false),
      ),
    [items, search],
  )

  function openCreateDialog() {
    setCreateForm(emptyCreateForm)
    setCreateError("")
    setCreateOpen(true)
  }

  function handleCreate() {
    if (!activeCat) return
    const code = createForm.code.trim()
    const name = createForm.name.trim()
    const expenseName = createForm.expenseName.trim()

    if (!code || !name) {
      setCreateError("编码和名称为必填项")
      return
    }
    if (isExpenseItem && !expenseName) {
      setCreateError("费用项目需填写费用名称")
      return
    }
    if (items.some((i) => i.code.toLowerCase() === code.toLowerCase())) {
      setCreateError("编码已存在，请使用其他编码")
      return
    }

    const newItem: BasicDataItem = {
      id: `custom-${activeKey}-${Date.now()}`,
      code,
      name,
      ...(isExpenseItem ? { expenseName } : {}),
      syncStatus: "已同步",
      enabled: true,
      lastSyncTime: formatDateTime(),
      source: activeCat.source,
      syncMethod: activeCat.syncMethod,
    }

    setCustomAuxData((prev) => ({
      ...prev,
      [activeKey]: [...(prev[activeKey] ?? []), newItem],
    }))
    setCreateOpen(false)
    setCreateForm(emptyCreateForm)
    setCreateError("")
  }

  return (
    <div className="flex h-full">
      {/* 分类树 */}
      <div className="w-64 shrink-0 overflow-y-auto border-r bg-card">
        <div className="px-4 py-4">
          <h2 className="text-sm font-semibold text-foreground">资料分类</h2>
        </div>
        <TreeGroup
          icon={Database}
          title="主数据"
          cats={masterCategories}
          activeKey={activeKey}
          onSelect={(k) => {
            setActiveKey(k)
            setSearch("")
          }}
        />
        <TreeGroup
          icon={Layers}
          title="辅助资料"
          cats={auxCategories}
          activeKey={activeKey}
          onSelect={(k) => {
            setActiveKey(k)
            setSearch("")
          }}
        />
      </div>

      {/* 列表 */}
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="space-y-4 p-6">
          <div className="flex items-start justify-between gap-4">
            <PageHeader title={activeCat?.label ?? "基础资料"} />
            {isAux && (
              <Button size="sm" onClick={openCreateDialog}>
                <Plus className="mr-1.5 h-4 w-4" />
                新建
              </Button>
            )}
          </div>

          <div className="relative max-w-xs">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索编码 / 名称"
              className="pl-8"
            />
          </div>

          <div className="rounded-lg border bg-card">
            {filtered.length === 0 ? (
              <EmptyState message="没有符合条件的资料项" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>编码</TableHead>
                    {isExpenseItem && <TableHead>费用名称</TableHead>}
                    <TableHead>{isExpenseItem ? "费用项目" : "名称"}</TableHead>
                    {isOrg && <TableHead>金蝶部门编码</TableHead>}
                    <TableHead>启用状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {item.code}
                      </TableCell>
                      {isExpenseItem && (
                        <TableCell className="text-muted-foreground">
                          {item.expenseName ?? "—"}
                        </TableCell>
                      )}
                      <TableCell className="font-medium">{item.name}</TableCell>
                      {isOrg && (
                        <TableCell>
                          {editingId === item.id ? (
                            <div className="flex items-center gap-1">
                              <Input
                                autoFocus
                                value={editingVal}
                                onChange={(e) => setEditingVal(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitEdit(item.id)
                                  if (e.key === "Escape") cancelEdit()
                                }}
                                className="h-7 w-36 px-2 font-mono text-xs"
                              />
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="h-6 w-6 shrink-0 text-emerald-600 hover:text-emerald-700"
                                onClick={() => commitEdit(item.id)}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="h-6 w-6 shrink-0 text-muted-foreground"
                                onClick={cancelEdit}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "font-mono text-xs",
                                  getKingdeeCode(item)
                                    ? "text-foreground"
                                    : "italic text-muted-foreground/50",
                                )}
                              >
                                {getKingdeeCode(item) || "未配置"}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
                                onClick={() => startEdit(item)}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      )}
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 text-xs",
                            isEnabled(item) ? "text-emerald-600" : "text-muted-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              isEnabled(item) ? "bg-emerald-500" : "bg-muted-foreground/40",
                            )}
                          />
                          {isEnabled(item) ? "已启用" : "已停用"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-primary"
                            onClick={() => setSelected(item)}
                          >
                            详情
                          </Button>
                          {isAux && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className={cn(
                                "h-7",
                                isEnabled(item)
                                  ? "text-destructive hover:text-destructive"
                                  : "text-emerald-600 hover:text-emerald-700",
                              )}
                              onClick={() => toggleEnabled(item)}
                            >
                              {isEnabled(item) ? "禁用" : "启用"}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          <p className="text-xs text-muted-foreground">共 {filtered.length} 条记录</p>
        </div>
      </div>

      {/* 详情抽屉 */}
      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{selected?.name}</SheetTitle>
            <SheetDescription>{activeCat?.label} · 资料详情</SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="px-4 pb-6">
              <FieldGrid cols={2}>
                <Field label="编码">{selected.code}</Field>
                {isExpenseItem && selected.expenseName ? (
                  <>
                    <Field label="费用名称">{selected.expenseName}</Field>
                    <Field label="费用项目">{selected.name}</Field>
                  </>
                ) : (
                  <Field label="名称">{selected.name}</Field>
                )}
                {isOrg && (
                  <Field label="金蝶部门编码">
                    <span className="font-mono">{getKingdeeCode(selected) || "—"}</span>
                  </Field>
                )}
                <Field label="启用状态">{isEnabled(selected) ? "已启用" : "已停用"}</Field>
              </FieldGrid>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新建{activeCat?.label ?? "辅助资料"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="aux-code">编码</Label>
              <Input
                id="aux-code"
                placeholder="请输入编码"
                value={createForm.code}
                onChange={(e) => setCreateForm((f) => ({ ...f, code: e.target.value }))}
              />
            </div>
            {isExpenseItem && (
              <div className="space-y-2">
                <Label htmlFor="aux-expense-name">费用名称</Label>
                <Input
                  id="aux-expense-name"
                  placeholder="如：职工薪酬、运营费用"
                  value={createForm.expenseName}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, expenseName: e.target.value }))
                  }
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="aux-name">{isExpenseItem ? "费用项目" : "名称"}</Label>
              <Input
                id="aux-name"
                placeholder={isExpenseItem ? "请输入费用项目名称" : "请输入名称"}
                value={createForm.name}
                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            {createError && <p className="text-sm text-destructive">{createError}</p>}
            <p className="text-xs text-muted-foreground">
              新建后将默认启用，数据来源为「{activeCat?.source}」，同步方式为「
              {activeCat?.syncMethod}」。
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreate}>确认新建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TreeGroup({
  icon: Icon,
  title,
  cats,
  activeKey,
  onSelect,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  cats: Cat[]
  activeKey: string
  onSelect: (key: string) => void
}) {
  return (
    <div className="pb-2">
      <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {title}
      </div>
      <div className="space-y-0.5 px-2">
        {cats.map((c) => {
          const active = c.key === activeKey
          return (
            <button
              key={c.key}
              onClick={() => onSelect(c.key)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors",
                active
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-foreground/70 hover:bg-muted",
              )}
            >
              <ChevronRight
                className={cn("h-3.5 w-3.5 shrink-0", active ? "text-primary" : "text-transparent")}
              />
              <span className="flex-1 truncate text-left">{c.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
