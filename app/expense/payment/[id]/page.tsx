import PaymentDetailClient from "./detail-client"
import { paymentStaticParams } from "@/lib/static-route-params"

export function generateStaticParams() {
  return paymentStaticParams()
}

export default function PaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return <PaymentDetailClient params={params} />
}
