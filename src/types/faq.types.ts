import type { ListingApprovalStatus, ListingStatus } from "@/enums"
import type { PaginatedResponse, PaginationParams } from "./common.types"
import type { ListingWithRelations } from "./listing.types"
import type { UserProfileResponse } from "./user.types"

export interface ListingFaqData {
  id: string
  listing_id: string
  user_id: string
  question: string
  answer: string
  approval_status: ListingApprovalStatus
  status: ListingStatus
  rejection_reason?: string | null
  approved_at?: string | null
  rejected_at?: string | null
  created_at: string
  updated_at: string
}

export interface ListingFaqWithRelations extends ListingFaqData {
  listing?: ListingWithRelations | null
  user?: UserProfileResponse | null
}

export interface ListingFaqQueryParams extends PaginationParams {
  search?: string
  approvalStatus?: ListingApprovalStatus | "All"
  status?: ListingStatus | "All"
  listingId?: string
  userId?: string
}

export type ListingFaqResponse = PaginatedResponse<ListingFaqWithRelations>

export interface ListingFaqStatsResponse {
  totalFaqs: number
  pendingFaqs: number
  approvedFaqs: number
  rejectedFaqs: number
}

export interface RejectListingFaqPayload {
  id: string
  rejectionReason: string
}
