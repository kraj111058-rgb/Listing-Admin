import type {
  ListingApprovalStatus,
  ListingPaymentStatus,
  ListingPlanTier,
  ListingStatus,
} from "@/enums"
import type { CategoryData } from "./category.types"
import type { PaginatedResponse, PaginationParams } from "./common.types"
import type { CityData, StateData } from "./location.types"
import type { SubscriptionPlanData } from "./subscription-plan.types"
import type { UserProfileResponse } from "./user.types"

export interface ListingData {
  id: string
  user_id: string
  category_id: string
  state_id: string
  city_id: string
  plan_id: string

  name: string
  slug: string
  short_description: string
  full_description: string
  established?: string | null
  employees?: string | null
  gstin?: string | null
  tags: string[]

  address: string
  pincode: string
  latitude?: number | null
  longitude?: number | null
  phone: string
  secondary_phone?: string | null
  email: string
  website?: string | null
  is_24x7: boolean
  open_time?: string | null
  close_time?: string | null
  closed_days: string[]

  logo?: string | null
  gallery: string[]
  whatsapp?: string | null
  facebook?: string | null
  instagram?: string | null
  twitter?: string | null
  linkedin?: string | null
  youtube?: string | null

  meta_title: string | null
  meta_description: string | null
  meta_keywords: string | null

  plan_tier: ListingPlanTier
  payment_status?: ListingPaymentStatus | null
  plan_started_at?: string | null
  plan_expires_at?: string | null

  approval_status: ListingApprovalStatus
  status: ListingStatus
  rejection_reason?: string | null
  approved_at?: string | null
  rejected_at?: string | null

  views: number
  rating: number
  reviews_count: number

  created_at: string
  updated_at: string
}

export interface ListingWithRelations extends ListingData {
  category?: CategoryData | null
  state?: StateData | null
  city?: CityData | null
  plan?: SubscriptionPlanData | null
  user?: UserProfileResponse | null
  faqs?: { count: number }[]
  services_products?: { count: number }[]
}

export interface ListingQueryParams extends PaginationParams {
  search?: string
  approvalStatus?: ListingApprovalStatus | "All"
  status?: ListingStatus | "All"
  userId?: string
  categoryId?: string
}

export type ListingResponse = PaginatedResponse<ListingWithRelations>

export interface ListingStatsResponse {
  totalListings: number
  approvedListings: number
  pendingListings: number
  rejectedListings: number
  activeListings: number
}

export interface RejectListingPayload {
  id: string
  reason: string
}

export interface ToggleListingStatusPayload {
  id: string
  status: ListingStatus
}
