import { ListingStatus } from "@/enums"
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase"
import type {
  ListingServiceProductData,
  ListingServiceProductQueryParams,
  ListingServiceProductResponse,
  ListingServiceProductStatsResponse,
  ListingServiceProductWithRelations,
  ToggleServiceProductStatusPayload,
} from "@/types"

const LISTING_SERVICE_WITH_RELATIONS_SELECT = `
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

export const serviceProductService = {
  // Fetch all offerings with server-side pagination, search & filters
  getListingServices: async (
    params?: ListingServiceProductQueryParams
  ): Promise<ListingServiceProductResponse> => {
    const page = params?.page ?? 1
    const pageLimit = params?.pageLimit ?? 10
    const search = params?.search?.trim()
    const status = params?.status
    const listingId = params?.listingId
    const userId = params?.userId

    const from = (page - 1) * pageLimit
    const to = from + pageLimit - 1

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .select(LISTING_SERVICE_WITH_RELATIONS_SELECT, { count: "exact" })

    if (status && status !== "All") {
      query = query.eq("status", status)
    }

    if (listingId && listingId !== "ALL") {
      query = query.eq("listing_id", listingId)
    }

    if (userId && userId !== "ALL") {
      query = query.eq("user_id", userId)
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim()
      if (cleanSearch) {
        query = query.or(
          `name.ilike.%${cleanSearch}%,category.ilike.%${cleanSearch}%,description.ilike.%${cleanSearch}%`
        )
      }
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const total = count ?? 0
    const totalPages = Math.ceil(total / pageLimit)

    return {
      data: (data as unknown as ListingServiceProductWithRelations[]) || [],
      total,
      page,
      pageLimit,
      totalPages,
    }
  },

  // Fetch summary counts
  getListingServiceStats: async (): Promise<ListingServiceProductStatsResponse> => {
    const table = SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS

    const [totalRes, activeRes, inactiveRes, popularRes] = await Promise.all([
      supabase.from(table).select("*", { count: "exact", head: true }),
      supabase
        .from(table)
        .select("*", { count: "exact", head: true })
        .eq("status", ListingStatus.ACTIVE),
      supabase
        .from(table)
        .select("*", { count: "exact", head: true })
        .eq("status", ListingStatus.INACTIVE),
      supabase
        .from(table)
        .select("*", { count: "exact", head: true })
        .eq("popular", true),
    ])

    if (totalRes.error) throw new Error(totalRes.error.message)

    return {
      totalOfferings: totalRes.count ?? 0,
      activeOfferings: activeRes.count ?? 0,
      inactiveOfferings: inactiveRes.count ?? 0,
      popularOfferings: popularRes.count ?? 0,
    }
  },

  // Toggle Active / Inactive moderation status
  toggleListingServiceStatus: async ({
    id,
    status,
  }: ToggleServiceProductStatusPayload): Promise<ListingServiceProductData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw new Error(error.message)

    return data as ListingServiceProductData
  },

  // Delete offering
  deleteListingService: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .delete()
      .eq("id", id)

    if (error) throw new Error(error.message)
  },
}
