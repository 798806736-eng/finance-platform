import type { ApprovalRole } from "./types"

export interface CurrentUser {
  name: string
  role: ApprovalRole
}

export const CURRENT_USER: CurrentUser = {
  name: "温卡莉",
  role: "出纳",
}
