import type {
  ListingPlanTier,
  PaymentMethod,
  PaymentStatus,
  PaymentType,
} from "@/enums"
import type { PaginatedResponse, PaginationParams } from "./common.types"
import type { ListingWithRelations } from "./listing.types"
import type { SubscriptionPlanData } from "./subscription-plan.types"
import type { UserProfileResponse } from "./user.types"

export interface PaymentData {
  id: string
  user_id: string
  listing_id: string
  plan_id: string
  plan_tier: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO
  payment_type: PaymentType
  amount: number
  currency: string
  payment_method: PaymentMethod
  transaction_id: string
  payment_screenshot?: string | null
  status: PaymentStatus
  rejection_reason?: string | null
  paid_at?: string | null
  rejected_at?: string | null
  created_at: string
  updated_at: string
}

export interface PaymentWithRelations extends PaymentData {
  user?: UserProfileResponse | null
  listing?: ListingWithRelations | null
  plan?: SubscriptionPlanData | null
}

export interface PaymentQueryParams extends PaginationParams {
  search?: string
  status?: PaymentStatus | "All"
  listingId?: string
}

export type PaymentResponse = PaginatedResponse<PaymentWithRelations>

export interface PaymentStatsData {
  totalRevenue: number
  totalPayments: number
  pendingCount: number
  paidCount: number
  rejectedCount: number
}
