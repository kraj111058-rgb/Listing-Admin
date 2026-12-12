import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase"
import type {
  ServiceProductInquiryQueryParams,
  ServiceProductInquiryResponse,
  ServiceProductInquiryWithRelations,
} from "@/types"

const ADMIN_INQUIRY_SELECT = `
  *,
  listing:listing_id (
    *,
    category:category_id (*),
    city:city_id (*)
  ),
  owner:owner_id (*),
  service_item:service_id (*)
`

export const serviceProductInquiryService = {
  // Admin (Read-Only): Fetch all service & product inquiries with pagination, search & status filter
  getInquiries: async (
    params?: ServiceProductInquiryQueryParams
  ): Promise<ServiceProductInquiryResponse> => {
    const page = params?.page ?? 1
    const pageLimit = params?.pageLimit ?? 10
    const search = params?.search?.trim()
    const status = params?.status

    const from = (page - 1) * pageLimit
    const to = from + pageLimit - 1

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SERVICE_PRODUCT_INQUIRIES)
      .select(ADMIN_INQUIRY_SELECT, { count: "exact" })

    if (status && status !== "All") {
      query = query.eq("status", status)
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim()
      if (cleanSearch) {
        query = query.or(
          `full_name.ilike.%${cleanSearch}%,email.ilike.%${cleanSearch}%,phone.ilike.%${cleanSearch}%,service.ilike.%${cleanSearch}%,message.ilike.%${cleanSearch}%`
        )
      }
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const total = count ?? 0
    const totalPages = Math.ceil(total / pageLimit)

    return {
      data: (data ?? []) as ServiceProductInquiryWithRelations[],
      total,
      page,
      pageLimit,
      totalPages,
    }
  },

  // Fetch total service/product inquiries count
  getStats: async (): Promise<{ total: number }> => {
    const { count, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SERVICE_PRODUCT_INQUIRIES)
      .select("*", { count: "exact", head: true })

    if (error) throw new Error(error.message)

    return { total: count ?? 0 }
  },
}
