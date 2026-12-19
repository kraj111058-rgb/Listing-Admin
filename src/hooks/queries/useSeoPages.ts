import { seoService } from "@/services"
import type { SeoPayload, SeoQueryParams } from "@/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export const seoKeys = {
  all: ["seo"] as const,
  lists: (params?: SeoQueryParams) => [...seoKeys.all, "list", params] as const,
  stats: () => [...seoKeys.all, "stats"] as const,
}

// 1. Query: SEO Pages with Pagination & Search
export const useSeoPages = (params?: SeoQueryParams) => {
  return useQuery({
    queryKey: seoKeys.lists(params),
    queryFn: () => seoService.getSeoPages(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

// 2. Query: SEO Stats
export const useSeoStats = () => {
  return useQuery({
    queryKey: seoKeys.stats(),
    queryFn: () => seoService.getSeoStats(),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

// 3. Mutation: Create SEO Page
export const useCreateSeoPage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SeoPayload) => seoService.createSeoPage(payload),
    onSuccess: (newSeoPage) => {
      queryClient.invalidateQueries({ queryKey: seoKeys.all })
      toast.success(`SEO for "${newSeoPage.page_name}" created successfully.`)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// 4. Mutation: Update SEO Page
export const useUpdateSeoPage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: Partial<SeoPayload>
    }) => seoService.updateSeoPage(id, payload),
    onSuccess: (updatedSeoPage) => {
      queryClient.invalidateQueries({ queryKey: seoKeys.all })
      toast.success(`SEO for "${updatedSeoPage.page_name}" updated successfully.`)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// 5. Mutation: Delete SEO Page
export const useDeleteSeoPage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => seoService.deleteSeoPage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seoKeys.all })
      toast.success("SEO entry deleted successfully.")
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
