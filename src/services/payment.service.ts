import { PaymentStatus } from "@/enums"
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase"
import type {
  PaymentData,
  PaymentQueryParams,
  PaymentResponse,
  PaymentStatsData,
  PaymentWithRelations,
} from "@/types"

const PAYMENT_WITH_RELATIONS_SELECT = `
  *,
  user:user_id (*),
  listing:listing_id (
    *,
    category:category_id (*),
    city:city_id (*)
  ),
  plan:plan_id (*)
`

export const paymentService = {
  // Fetch paginated payments with search & status filter
  getPayments: async (
    params?: PaymentQueryParams
  ): Promise<PaymentResponse> => {
    const page = params?.page ?? 1
    const pageLimit = params?.pageLimit ?? 10
    const search = params?.search?.trim()
    const status = params?.status
    const listingId = params?.listingId

    const from = (page - 1) * pageLimit
    const to = from + pageLimit - 1

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .select(PAYMENT_WITH_RELATIONS_SELECT, { count: "exact" })

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim()
      if (cleanSearch) {
        query = query.or(
          `transaction_id.ilike.%${cleanSearch}%,plan_tier.ilike.%${cleanSearch}%,payment_type.ilike.%${cleanSearch}%`
        )
      }
    }

    if (status && status !== "All") {
      query = query.eq("status", status)
    }

    if (listingId) {
      query = query.eq("listing_id", listingId)
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const total = count ?? 0
    const totalPages = Math.ceil(total / pageLimit)

    return {
      data: (data ?? []) as PaymentWithRelations[],
      total,
      page,
      pageLimit,
      totalPages,
    }
  },

  // Fetch single payment details with full relations
  getPaymentDetails: async (id: string): Promise<PaymentWithRelations> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .select(PAYMENT_WITH_RELATIONS_SELECT)
      .eq("id", id)
      .single()

    if (error) throw new Error(error.message)
    return data as PaymentWithRelations
  },

  // Fetch payment statistics
  getPaymentStats: async (): Promise<PaymentStatsData> => {
    const [totalRes, pendingRes, paidRowsRes, rejectedRes] = await Promise.all([
      supabase
        .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
        .select("*", { count: "exact", head: true }),
      supabase
        .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
        .select("*", { count: "exact", head: true })
        .eq("status", PaymentStatus.PENDING),
      supabase
        .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
        .select("amount")
        .eq("status", PaymentStatus.PAID),
      supabase
        .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
        .select("*", { count: "exact", head: true })
        .eq("status", PaymentStatus.REJECTED),
    ])

    if (totalRes.error) throw new Error(totalRes.error.message)
    if (pendingRes.error) throw new Error(pendingRes.error.message)
    if (paidRowsRes.error) throw new Error(paidRowsRes.error.message)
    if (rejectedRes.error) throw new Error(rejectedRes.error.message)

    const paidRows = paidRowsRes.data ?? []
    const totalRevenue = paidRows.reduce(
      (sum, row) => sum + Number(row.amount || 0),
      0
    )

    return {
      totalRevenue,
      totalPayments: totalRes.count ?? 0,
      pendingCount: pendingRes.count ?? 0,
      paidCount: paidRows.length,
      rejectedCount: rejectedRes.count ?? 0,
    }
  },

  // Verify and approve payment -> Paid
  approvePayment: async (id: string): Promise<PaymentData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .update({ status: PaymentStatus.PAID })
      .eq("id", id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data as PaymentData
  },

  // Reject payment with mandatory reason -> Rejected
  rejectPayment: async (id: string, reason: string): Promise<PaymentData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .update({
        status: PaymentStatus.REJECTED,
        rejection_reason: reason.trim(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data as PaymentData
  },
}
