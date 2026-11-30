import { ListingApprovalStatus } from "@/enums"
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase"
import type {
  ListingFaqQueryParams,
  ListingFaqResponse,
  ListingFaqStatsResponse,
  ListingFaqWithRelations,
  RejectListingFaqPayload,
} from "@/types"

const LISTING_FAQ_WITH_RELATIONS_SELECT = `
  *,
  listing:listing_id (
    *,
    category:category_id (*),
    state:state_id (*),
    city:city_id (*),
    plan:plan_id (*),
    user:user_id (*)
  ),
  user:user_id (*)
`

export const faqService = {
  // Fetch FAQs with server-side pagination, search & filters
  getListingFaqs: async (
    params?: ListingFaqQueryParams
  ): Promise<ListingFaqResponse> => {
    const page = params?.page ?? 1
    const pageLimit = params?.pageLimit ?? 10
    const search = params?.search?.trim()
    const approvalStatus = params?.approvalStatus
    const status = params?.status
    const listingId = params?.listingId
    const userId = params?.userId

    const from = (page - 1) * pageLimit
    const to = from + pageLimit - 1

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .select(LISTING_FAQ_WITH_RELATIONS_SELECT, { count: "exact" })

    // Approval status filter
    if (approvalStatus && approvalStatus !== "All") {
      query = query.eq("approval_status", approvalStatus)
    }

    // Active/Inactive status filter
    if (status && status !== "All") {
      query = query.eq("status", status)
    }

    // Specific listing filter
    if (listingId && listingId !== "ALL") {
      query = query.eq("listing_id", listingId)
    }

    // Specific user filter
    if (userId && userId !== "ALL") {
      query = query.eq("user_id", userId)
    }

    // Sanitized search query: question, answer
    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim()
      if (cleanSearch) {
        query = query.or(
          `question.ilike.%${cleanSearch}%,answer.ilike.%${cleanSearch}%`
        )
      }
    }

    // Always sort newest first
    query = query.order("created_at", { ascending: false }).range(from, to)

    const { data, count, error } = await query

    if (error) throw new Error(error.message);

    const total = count ?? 0
    const totalPages = Math.ceil(total / pageLimit)

    return {
      data: (data as unknown as ListingFaqWithRelations[]) || [],
      total,
      page,
      pageLimit,
      totalPages,
    }
  },

  // Fetch FAQ summary counts for stats cards
  getListingFaqStats: async (): Promise<ListingFaqStatsResponse> => {
    const table = SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS

    const [totalRes, pendingRes, approvedRes, rejectedRes] =
      await Promise.all([
        supabase.from(table).select("*", { count: "exact", head: true }),
        supabase
          .from(table)
          .select("*", { count: "exact", head: true })
          .eq("approval_status", ListingApprovalStatus.PENDING),
        supabase
          .from(table)
          .select("*", { count: "exact", head: true })
          .eq("approval_status", ListingApprovalStatus.APPROVED),
        supabase
          .from(table)
          .select("*", { count: "exact", head: true })
          .eq("approval_status", ListingApprovalStatus.REJECTED),
      ])

    if (totalRes.error) throw new Error(totalRes.error.message);

    return {
      totalFaqs: totalRes.count ?? 0,
      pendingFaqs: pendingRes.count ?? 0,
      approvedFaqs: approvedRes.count ?? 0,
      rejectedFaqs: rejectedRes.count ?? 0,
    }
  },

  // Fetch single FAQ by ID
  getListingFaqById: async (
    id: string
  ): Promise<ListingFaqWithRelations> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .select(LISTING_FAQ_WITH_RELATIONS_SELECT)
      .eq("id", id)
      .single()

    if (error) throw new Error(error.message);

    return data as ListingFaqWithRelations
  },

  // Approve FAQ
  approveListingFaq: async (id: string): Promise<void> => {
    const now = new Date().toISOString()
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .update({
        approval_status: ListingApprovalStatus.APPROVED,
        approved_at: now,
        rejection_reason: null,
        updated_at: now,
      })
      .eq("id", id)

    if (error) throw new Error(error.message)
  },

  // Reject FAQ with reason
  rejectListingFaq: async (payload: RejectListingFaqPayload): Promise<void> => {
    const now = new Date().toISOString()
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .update({
        approval_status: ListingApprovalStatus.REJECTED,
        rejection_reason: payload.rejectionReason,
        rejected_at: now,
        updated_at: now,
      })
      .eq("id", payload.id)

    if (error) throw new Error(error.message)
  },

  // Pure DB delete
  deleteListingFaq: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .delete()
      .eq("id", id)

    if (error) throw new Error(error.message)
  },
}
