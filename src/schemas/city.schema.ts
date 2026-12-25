import { z } from "zod"
import { CityStatus } from "@/enums"

export const citySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "City name is required")
    .min(2, "City name must be at least 2 characters")
    .max(60, "City name must be under 60 characters"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .min(2, "Slug must be at least 2 characters")
    .max(60, "Slug must be under 60 characters")
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  state_id: z
    .string()
    .min(1, "Please select an Indian state or union territory"),
  state_code: z
    .string()
    .min(1, "State code is required"),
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
  status: z.nativeEnum(CityStatus),
})

export type CityFormValues = z.infer<typeof citySchema>
