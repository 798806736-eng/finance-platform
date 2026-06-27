import ReimbursementDetailClient from "./detail-client"
import { reimbursementStaticParams } from "@/lib/static-route-params"

export function generateStaticParams() {
  return reimbursementStaticParams()
}

export default function ReimbursementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return <ReimbursementDetailClient params={params} />
}
