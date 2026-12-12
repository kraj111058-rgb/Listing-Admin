import { paymentService } from "@/services"
import type { PaymentQueryParams } from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { LISTING_QUERY_KEYS } from "./useListings"

export const PAYMENT_QUERY_KEYS = {
  all: ["payments"] as const,
  list: (params?: PaymentQueryParams) =>
    [...PAYMENT_QUERY_KEYS.all, "list", params] as const,
  detail: (id?: string) => [...PAYMENT_QUERY_KEYS.all, "detail", id] as const,
  stats: () => [...PAYMENT_QUERY_KEYS.all, "stats"] as const,
} as const

export const usePayments = (params?: PaymentQueryParams) => {
  return useQuery({
    queryKey: PAYMENT_QUERY_KEYS.list(params),
    queryFn: () => paymentService.getPayments(params),
    staleTime: 1000 * 60 * 2,
  })
}

export const usePaymentDetails = (id?: string) => {
  return useQuery({
    queryKey: PAYMENT_QUERY_KEYS.detail(id),
    queryFn: () => paymentService.getPaymentDetails(id!),
    enabled: Boolean(id),
  })
}

export const usePaymentStats = () => {
  return useQuery({
    queryKey: PAYMENT_QUERY_KEYS.stats(),
    queryFn: () => paymentService.getPaymentStats(),
    staleTime: 1000 * 60 * 2,
  })
}

export const useApprovePayment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => paymentService.approvePayment(id),
    onSuccess: () => {
      toast.success("Payment verified and marked as Paid.")
      queryClient.invalidateQueries({ queryKey: PAYMENT_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export const useRejectPayment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      paymentService.rejectPayment(id, reason),
    onSuccess: () => {
      toast.success("Payment rejected with reason.")
      queryClient.invalidateQueries({ queryKey: PAYMENT_QUERY_KEYS.all })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
