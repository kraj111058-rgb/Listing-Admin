import { ListingApprovalStatus, type ListingStatus } from "@/enums"
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase"
import type {
  ListingData,
  ListingQueryParams,
  ListingResponse,
  ListingStatsResponse,
  ListingWithRelations,
} from "@/types"

const LISTING_WITH_RELATIONS_SELECT = `
  *,
  category:category_id (*),
  state:state_id (*),
  city:city_id (*),
  plan:plan_id (*),
  user:user_id (*),
  faqs:${SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS}(count),
  services_products:${SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS}(count)
`

export const listingService = {
  // Fetch listings with server-side pagination, search & filters
  getListings: async (params?: ListingQueryParams): Promise<ListingResponse> => {
    const page = params?.page ?? 1
    const pageLimit = params?.pageLimit ?? 10
    const search = params?.search?.trim()
    const approvalStatus = params?.approvalStatus
    const status = params?.status
    const userId = params?.userId
    const categoryId = params?.categoryId

    const from = (page - 1) * pageLimit
    const to = from + pageLimit - 1

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT, { count: "exact" })

    // Approval status filter
    if (approvalStatus && approvalStatus !== "All") {
      query = query.eq("approval_status", approvalStatus)
    }

    // Active/Inactive status filter
    if (status && status !== "All") {
      query = query.eq("status", status)
    }

    // Specific user filter
    if (userId && userId !== "ALL") {
      query = query.eq("user_id", userId)
    }

    // Specific category filter
    if (categoryId && categoryId !== "ALL") {
      query = query.eq("category_id", categoryId)
    }

    // Sanitized search query: name, slug, address
    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim()
      if (cleanSearch) {
        query = query.or(
          `name.ilike.%${cleanSearch}%,slug.ilike.%${cleanSearch}%,address.ilike.%${cleanSearch}%`
        )
      }
    }

    // Always sort by latest created_at first
    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const total = count ?? 0
    const totalPages = Math.ceil(total / pageLimit)

    return {
      data: (data || []) as unknown as ListingWithRelations[],
      total,
      page,
      pageLimit,
      totalPages,
    }
  },

  // Fetch listing statistics using fast head queries
  getListingStats: async (): Promise<ListingStatsResponse> => {
    const [totalRes, approvedRes, pendingRes, rejectedRes, activeRes] =
      await Promise.all([
        supabase
          .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
          .select("*", { count: "exact", head: true }),
        supabase
          .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
          .select("*", { count: "exact", head: true })
          .eq("approval_status", ListingApprovalStatus.APPROVED),
        supabase
          .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
          .select("*", { count: "exact", head: true })
          .eq("approval_status", ListingApprovalStatus.PENDING),
        supabase
          .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
          .select("*", { count: "exact", head: true })
          .eq("approval_status", ListingApprovalStatus.REJECTED),
        supabase
          .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
          .select("*", { count: "exact", head: true })
          .eq("status", "Active"),
      ])

    if (totalRes.error) throw new Error(totalRes.error.message)
    if (approvedRes.error) throw new Error(approvedRes.error.message)
    if (pendingRes.error) throw new Error(pendingRes.error.message)
    if (rejectedRes.error) throw new Error(rejectedRes.error.message)
    if (activeRes.error) throw new Error(activeRes.error.message)

    return {
      totalListings: totalRes.count ?? 0,
      approvedListings: approvedRes.count ?? 0,
      pendingListings: pendingRes.count ?? 0,
      rejectedListings: rejectedRes.count ?? 0,
      activeListings: activeRes.count ?? 0,
    }
  },

  // Fetch single listing by ID with full relations
  getListingById: async (id: string): Promise<ListingWithRelations> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT)
      .eq("id", id)
      .single()

    if (error) throw new Error(error.message)
    return data as unknown as ListingWithRelations
  },

  // Approve a listing
  approveListing: async (id: string): Promise<ListingData> => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .update({
        approval_status: ListingApprovalStatus.APPROVED,
        approved_at: now,
        rejection_reason: null,
        rejected_at: null,
        updated_at: now,
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data as ListingData
  },

  // Reject a listing with reason
  rejectListing: async (id: string, reason: string): Promise<ListingData> => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .update({
        approval_status: ListingApprovalStatus.REJECTED,
        rejection_reason: reason.trim(),
        rejected_at: now,
        approved_at: null,
        updated_at: now,
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data as ListingData
  },

  // Toggle listing active/inactive status
  toggleListingStatus: async (
    id: string,
    status: ListingStatus
  ): Promise<ListingData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data as ListingData
  },

  // Delete a listing
  deleteListing: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .delete()
      .eq("id", id)

    if (error) throw new Error(error.message)
  },
}
