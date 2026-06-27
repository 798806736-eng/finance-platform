import { applications, payments, reimbursements } from "./mock-data"

export function applicationStaticParams() {
  return applications.map((item) => ({ id: item.id }))
}

export function paymentStaticParams() {
  return payments.map((item) => ({ id: item.id }))
}

export function reimbursementStaticParams() {
  return reimbursements.map((item) => ({ id: item.id }))
}
