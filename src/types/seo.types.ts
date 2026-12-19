import type { SeoFormValues } from "@/schemas/seo.schema"
import type { PaginatedResponse, PaginationParams } from "./common.types"

export interface SeoPageData {
  id: string
  path: string
  page_name: string
  meta_title: string
  meta_description: string
  meta_keywords: string
  created_at: string
  updated_at: string
}

// 1:1 Direct Match with Form Values - Zero Omit needed
export type SeoPayload = SeoFormValues

export interface SeoQueryParams extends PaginationParams {
  search?: string
}

export type SeoResponse = PaginatedResponse<SeoPageData>

export interface SeoStatsData {
  totalPages: number
  configuredPages: number
  avgTitleLength: number
}
