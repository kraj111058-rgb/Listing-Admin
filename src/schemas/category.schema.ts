import { z } from "zod"
import { CategoryStatus } from "@/enums"

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(100, "Category name cannot exceed 100 characters"),
  slug: z
    .string()
    .trim()
    .min(1, "URL slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug can only contain lowercase letters, numbers, and single hyphens"
    ),
  image: z
    .string()
    .min(1, "Please upload a category image"),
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
    .min(1, "Meta keywords are required")
    .max(500, "Meta keywords must be under 500 characters"),
  status: z.nativeEnum(CategoryStatus),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
