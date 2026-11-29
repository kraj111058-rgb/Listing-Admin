export const ListingApprovalStatus = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
} as const

export type ListingApprovalStatus =
  (typeof ListingApprovalStatus)[keyof typeof ListingApprovalStatus]

export const ListingStatus = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
} as const

export type ListingStatus = (typeof ListingStatus)[keyof typeof ListingStatus]

export const ListingPlanTier = {
  FREE: "free",
  FEATURED: "featured",
  FEATURED_PRO: "featured-pro",
} as const

export type ListingPlanTier =
  (typeof ListingPlanTier)[keyof typeof ListingPlanTier]
