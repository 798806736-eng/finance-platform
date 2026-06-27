import ApplicationDetailClient from "./detail-client"
import { applicationStaticParams } from "@/lib/static-route-params"

export function generateStaticParams() {
  return applicationStaticParams()
}

export default function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return <ApplicationDetailClient params={params} />
}
