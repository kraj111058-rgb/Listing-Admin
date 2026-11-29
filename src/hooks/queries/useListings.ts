import type { ListingStatus } from "@/enums"
import { listingService } from "@/services"
import type { ListingQueryParams, RejectListingPayload } from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export const LISTING_QUERY_KEYS = {
  allListings: ["listings"] as const,
  listingsList: (params?: ListingQueryParams) =>
    ["listings", "list", params] as const,
  listingStats: ["listings", "stats"] as const,
  listingDetail: (id: string) => ["listings", id] as const,
} as const

// 1. Fetch listings with pagination, search & filters
export const useListings = (params?: ListingQueryParams) => {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.listingsList(params),
    queryFn: () => listingService.getListings(params),
    staleTime: 1000 * 60 * 2, // 2 minutes cache
  })
}

// 2. Fetch listing statistics
export const useListingStats = () => {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.listingStats,
    queryFn: () => listingService.getListingStats(),
    staleTime: 1000 * 60 * 2,
  })
}

// 3. Fetch single listing details by ID
export const useListingDetail = (id: string) => {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.listingDetail(id),
    queryFn: () => listingService.getListingById(id),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  })
}

// 4. Approve listing mutation
export const useApproveListing = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => listingService.approveListing(id),
    onSuccess: (_, id) => {
      toast.success("Listing approved successfully.")
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingStats })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingDetail(id) })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

// 5. Reject listing mutation
export const useRejectListing = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, reason }: RejectListingPayload) =>
      listingService.rejectListing(id, reason),
    onSuccess: (_, { id }) => {
      toast.success("Listing rejected.")
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingStats })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingDetail(id) })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

// 6. Toggle listing active/inactive status mutation (kept for future reference)
export const useToggleListingStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ListingStatus }) =>
      listingService.toggleListingStatus(id, status),
    onSuccess: (_, { id, status }) => {
      toast.success(`Listing marked as ${status}.`)
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingStats })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingDetail(id) })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

// 7. Delete listing mutation
export const useDeleteListing = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => listingService.deleteListing(id),
    onSuccess: () => {
      toast.success("Listing deleted successfully.")
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.allListings })
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.listingStats })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
