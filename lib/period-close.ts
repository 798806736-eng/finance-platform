import type { AccrualAdjustmentMode } from "./types"

export const PERIOD_CLOSE_CONFIG: { companyShortName: string; period: string; closed: boolean }[] =
  [
    { companyShortName: "深圳护家", period: "2026-05", closed: true },
    { companyShortName: "深圳护家", period: "2026-06", closed: false },
    { companyShortName: "深圳港中颜", period: "2026-05", closed: true },
    { companyShortName: "深圳港中颜", period: "2026-06", closed: false },
    { companyShortName: "杭州悦己科技", period: "2026-05", closed: true },
    { companyShortName: "杭州悦己科技", period: "2026-06", closed: false },
    { companyShortName: "上海简瑜贸易", period: "2026-05", closed: true },
    { companyShortName: "上海简瑜贸易", period: "2026-06", closed: false },
  ]

export function isPeriodClosed(companyShortName: string, period: string): boolean {
  const hit = PERIOD_CLOSE_CONFIG.find(
    (c) => c.companyShortName === companyShortName && c.period === period,
  )
  return hit?.closed ?? false
}

export function getNextOpenPeriod(companyShortName: string, fromPeriod: string): string {
  const [y, m] = fromPeriod.split("-").map(Number)
  let year = y
  let month = m + 1
  if (month > 12) {
    month = 1
    year += 1
  }
  const period = `${year}-${String(month).padStart(2, "0")}`
  if (isPeriodClosed(companyShortName, period)) {
    return getNextOpenPeriod(companyShortName, period)
  }
  return period
}

export function resolveAdjustmentMode(
  companyShortName: string,
  targetPeriod: string,
  isSupplement: boolean,
): AccrualAdjustmentMode {
  const closed = isPeriodClosed(companyShortName, targetPeriod)
  if (isSupplement) return closed ? "次月补提单" : "当期补提"
  return closed ? "次月负数单" : "当期红冲"
}

export function formatPeriodLabel(period: string): string {
  const [year, month] = period.split("-")
  return `${year}年${month}月`
}

export function getAdjustmentModeDescription(
  mode: AccrualAdjustmentMode,
  applyNo: string,
  closedPeriods: string[],
): string {
  switch (mode) {
    case "当期红冲":
      return "目标期间未关账，将生成红字冲销计提单并当期下推金蝶。"
    case "次月负数单": {
      const labels = closedPeriods.map(formatPeriodLabel).join("、")
      return `期间 ${labels} 已关账，将新建负数业务计提单下推金蝶（关联原单 ${applyNo}），不直接冲改旧凭证。`
    }
    case "当期补提":
      return "目标期间未关账，将生成补提计提单并当期下推金蝶。"
    case "次月补提单": {
      const labels = closedPeriods.map(formatPeriodLabel).join("、")
      return `期间 ${labels} 已关账，将新建正数补提计提单在开放期间下推金蝶（关联原单 ${applyNo}）。`
    }
  }
}
