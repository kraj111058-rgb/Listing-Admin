import { faqService } from "@/services"
import type { ListingFaqQueryParams, RejectListingFaqPayload } from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { LISTING_QUERY_KEYS } from "./useListings"

export const FAQ_QUERY_KEYS = {
  allFaqs: ["listing-faqs"] as const,
  faqsList: (params?: ListingFaqQueryParams) =>
    ["listing-faqs", "list", params] as const,
  faqStats: ["listing-faqs", "stats"] as const,
  faqDetail: (id: string) => ["listing-faqs", id] as const,
} as const

// 1. Fetch FAQs with pagination, search & filters
export const useListingFaqs = (params?: ListingFaqQueryParams) => {
  return useQuery({
    queryKey: FAQ_QUERY_KEYS.faqsList(params),
    queryFn: () => faqService.getListingFaqs(params),
    staleTime: 1000 * 60 * 2,
  })
}

// 2. Fetch FAQ statistics
export const useListingFaqStats = () => {
  return useQuery({
    queryKey: FAQ_QUERY_KEYS.faqStats,
    queryFn: () => faqService.getListingFaqStats(),
    staleTime: 1000 * 60 * 2,
  })
}

// 3. Fetch single FAQ details by ID
export const useListingFaqDetail = (id: string) => {
  return useQuery({
    queryKey: FAQ_QUERY_KEYS.faqDetail(id),
    queryFn: () => faqService.getListingFaqById(id),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  })
}

// 4. Approve FAQ mutation
export const useApproveListingFaq = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => faqService.approveListingFaq(id),
    onSuccess: () => {
      toast.success("Listing FAQ approved successfully.")
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// 5. Reject FAQ mutation
export const useRejectListingFaq = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RejectListingFaqPayload) =>
      faqService.rejectListingFaq(payload),
    onSuccess: () => {
      toast.success("Listing FAQ rejected successfully.")
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// 6. Delete FAQ mutation
export const useDeleteListingFaq = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => faqService.deleteListingFaq(id),
    onSuccess: () => {
      toast.success("Listing FAQ deleted successfully.")
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
