import { serviceProductService } from "@/services"
import type {
  ListingServiceProductQueryParams,
  ToggleServiceProductStatusPayload,
} from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { LISTING_QUERY_KEYS } from "./useListings"

export const SERVICE_PRODUCT_QUERY_KEYS = {
  allServices: ["listing-services-products"] as const,
  servicesList: (params?: ListingServiceProductQueryParams) =>
    ["listing-services-products", "list", params] as const,
} as const

// 1. Fetch services & products with pagination, search & filters
export const useListingServices = (
  params?: ListingServiceProductQueryParams
) => {
  return useQuery({
    queryKey: SERVICE_PRODUCT_QUERY_KEYS.servicesList(params),
    queryFn: () => serviceProductService.getListingServices(params),
    staleTime: 1000 * 60 * 2,
  })
}

// 2. Toggle Active / Inactive moderation status
export const useToggleListingServiceStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ToggleServiceProductStatusPayload) =>
      serviceProductService.toggleListingServiceStatus(payload),
    onSuccess: (data) => {
      toast.success(`Service / Product marked as ${data.status}.`)
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_QUERY_KEYS.allServices,
      })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// 3. Delete offering mutation
export const useDeleteListingService = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => serviceProductService.deleteListingService(id),
    onSuccess: () => {
      toast.success("Service / Product deleted successfully.")
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_QUERY_KEYS.allServices,
      })
      queryClient.invalidateQueries({
        queryKey: LISTING_QUERY_KEYS.allListings,
      })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
