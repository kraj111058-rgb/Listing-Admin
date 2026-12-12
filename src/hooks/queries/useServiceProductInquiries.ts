import { serviceProductInquiryService } from "@/services"
import type { ServiceProductInquiryQueryParams } from "@/types"
import { useQuery } from "@tanstack/react-query"

export const SERVICE_PRODUCT_INQUIRY_QUERY_KEYS = {
  all: ["service-product-inquiries"] as const,
  list: (params?: ServiceProductInquiryQueryParams) =>
    [...SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.all, "list", params] as const,
  stats: () => [...SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.all, "stats"] as const,
} as const

export const useServiceProductInquiries = (
  params?: ServiceProductInquiryQueryParams
) => {
  return useQuery({
    queryKey: SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.list(params),
    queryFn: () => serviceProductInquiryService.getInquiries(params),
    staleTime: 1000 * 60 * 2,
  })
}

export const useServiceProductInquiryStats = () => {
  return useQuery({
    queryKey: SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.stats(),
    queryFn: () => serviceProductInquiryService.getStats(),
    staleTime: 1000 * 60 * 2,
  })
}
