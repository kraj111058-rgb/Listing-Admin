import type { ListingStatus } from "@/enums"
import type { PaginatedResponse, PaginationParams } from "./common.types"
import type { ListingWithRelations } from "./listing.types"
import type { UserProfileResponse } from "./user.types"

export interface ListingServiceProductData {
  id: string
  listing_id: string
  user_id: string
  name: string
  category: string
  description: string
  price: number | null
  image?: string | null
  popular: boolean
  status: ListingStatus
  created_at: string
  updated_at: string
}

export interface ListingServiceProductWithRelations extends ListingServiceProductData {
  listing?: ListingWithRelations | null
  user?: UserProfileResponse | null
}

export interface ListingServiceProductQueryParams extends PaginationParams {
  search?: string
  status?: ListingStatus | "All"
  listingId?: string
  userId?: string
}

export type ListingServiceProductResponse = PaginatedResponse<ListingServiceProductWithRelations>

export interface ListingServiceProductStatsResponse {
  totalOfferings: number
  activeOfferings: number
  inactiveOfferings: number
  popularOfferings: number
}

export interface ToggleServiceProductStatusPayload {
  id: string
  status: ListingStatus
}
