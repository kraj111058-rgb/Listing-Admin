import type {
  InquiryPreferredContact,
  ServiceProductInquiryStatus,
} from "@/enums"
import type { PaginatedResponse, PaginationParams } from "./common.types"
import type { ListingWithRelations } from "./listing.types"
import type { ListingServiceProductData } from "./service-product.types"
import type { UserProfileResponse } from "./user.types"

export interface ServiceProductInquiryData {
  id: string
  listing_id: string
  service_id?: string | null
  owner_id: string
  full_name: string
  phone: string
  email: string
  service: string
  preferred_contact: InquiryPreferredContact
  message: string
  status: ServiceProductInquiryStatus
  created_at: string
  updated_at: string
}

export interface ServiceProductInquiryWithRelations extends ServiceProductInquiryData {
  listing?: ListingWithRelations | null
  owner?: UserProfileResponse | null
  service_item?: ListingServiceProductData | null
}

export interface ServiceProductInquiryQueryParams extends PaginationParams {
  search?: string
  status?: ServiceProductInquiryStatus | "All"
}

export type ServiceProductInquiryResponse = PaginatedResponse<ServiceProductInquiryWithRelations>
