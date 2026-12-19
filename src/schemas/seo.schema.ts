import { z } from "zod"

export const seoSchema = z.object({
  page_name: z
    .string()
    .trim()
    .min(1, "Page name is required")
    .min(2, "Page name must be at least 2 characters")
    .max(60, "Page name must be under 60 characters"),
  path: z
    .string()
    .trim()
    .min(1, "Route path is required")
    .regex(
      /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/,
      "Path must start with / (e.g. /about or /advertise/banner-ads)"
    ),
  meta_title: z
    .string()
    .trim()
    .min(1, "Meta title is required")
    .max(120, "Meta title must be under 120 characters"),
  meta_description: z
    .string()
    .trim()
    .min(1, "Meta description is required")
    .max(320, "Meta description must be under 320 characters"),
  meta_keywords: z
    .string()
    .trim()
    .min(1, "At least one keyword is required")
    .max(500, "Meta keywords must be under 500 characters"),
})

export type SeoFormValues = z.infer<typeof seoSchema>
