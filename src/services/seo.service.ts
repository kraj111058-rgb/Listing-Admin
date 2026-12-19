import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase"
import type {
  SeoPageData,
  SeoPayload,
  SeoQueryParams,
  SeoResponse,
  SeoStatsData,
} from "@/types"

export const seoService = {
  // Format Postgres duplicate/check constraint errors cleanly (matching locationService)
  formatSeoError: (
    error: { code?: string; message: string; details?: string | null },
    payload?: { path?: string; page_name?: string }
  ): Error => {
    if (error.code === "23505") {
      const raw = `${error.message} ${error.details || ""}`.toLowerCase()
      if (raw.includes("path") || raw.includes("seo_pages_path_key")) {
        return new Error(
          payload?.path
            ? `Route path "${payload.path}" already exists. Please choose a different route.`
            : "An SEO entry for this route path already exists."
        )
      }
      return new Error("An SEO entry with these details already exists.")
    }
    if (error.code === "23514") {
      return new Error(
        "Invalid SEO values. Ensure route starts with / and uses lowercase letters, numbers, or hyphens."
      )
    }
    return new Error(error.message)
  },

  // 1. Fetch SEO Pages with Server-side Pagination & Sanitized DB Search
  getSeoPages: async (params?: SeoQueryParams): Promise<SeoResponse> => {
    const page = params?.page || 1
    const pageLimit = params?.pageLimit || 10
    
    const from = (page - 1) * pageLimit
    const to = from + pageLimit - 1

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SEO_PAGES)
      .select("*", { count: "exact" })

    // Sanitized Search Filter (by page_name, path, meta_title or meta_keywords)
    if (params?.search && params.search.trim()) {
      const sanitized = params.search.replace(/[,()]/g, "").trim()
      if (sanitized) {
        query = query.or(
          `page_name.ilike.%${sanitized}%,path.ilike.%${sanitized}%,meta_title.ilike.%${sanitized}%,meta_keywords.ilike.%${sanitized}%`
        )
      }
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) throw new Error(error.message)

    const total = count || 0
    const totalPages = Math.ceil(total / pageLimit)

    return {
      data: (data as SeoPageData[]) || [],
      total,
      page,
      pageLimit,
      totalPages,
    }
  },

  // 2. Get SEO Stats
  getSeoStats: async (): Promise<SeoStatsData> => {
    const { data, count, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SEO_PAGES)
      .select("meta_title, meta_description, meta_keywords", { count: "exact" })

    if (error) throw new Error(error.message)

    const rows =
      (data as Pick<
        SeoPageData,
        "meta_title" | "meta_description" | "meta_keywords"
      >[]) || []
    const totalPages = count || rows.length
    const configuredPages = rows.filter(
      (p) =>
        Boolean(p.meta_title?.trim()) &&
        Boolean(p.meta_description?.trim()) &&
        Boolean(p.meta_keywords?.trim())
    ).length
    const avgTitleLength =
      totalPages > 0
        ? Math.round(
            rows.reduce((sum, p) => sum + (p.meta_title?.trim().length || 0), 0) /
              totalPages
          )
        : 0

    return {
      totalPages,
      configuredPages,
      avgTitleLength,
    }
  },

  // 3. Create New SEO Page (clean spread matching locationService)
  createSeoPage: async (payload: SeoPayload): Promise<SeoPageData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SEO_PAGES)
      .insert({
        ...payload,
      })
      .select()
      .single()

    if (error) throw seoService.formatSeoError(error, payload)

    return data as SeoPageData
  },

  // 4. Update Existing SEO Page (clean spread + updated_at matching locationService)
  updateSeoPage: async (
    id: string,
    payload: Partial<SeoPayload>
  ): Promise<SeoPageData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SEO_PAGES)
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw seoService.formatSeoError(error, payload)

    return data as SeoPageData
  },

  // 5. Delete SEO Page
  deleteSeoPage: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SEO_PAGES)
      .delete()
      .eq("id", id)

    if (error) throw new Error(error.message)
  },
}
