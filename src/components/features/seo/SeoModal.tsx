import { InputWithLabel } from "@/components/common/InputWithLabel"
import { Modal } from "@/components/common/modal"
import { TextareaWithLabel } from "@/components/common/TextareaWithLabel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCreateSeoPage, useUpdateSeoPage } from "@/hooks/queries"
import { cn } from "@/lib/utils"
import { seoSchema, type SeoFormValues } from "@/schemas/seo.schema"
import type { SeoPageData } from "@/types"
import { zodResolver } from "@hookform/resolvers/zod"
import { Globe, Plus, Save, Search } from "lucide-react"
import { useEffect } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"

interface SeoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  seoPage?: SeoPageData | null
}

function parseKeywordsPreview(raw: string): string[] {
  const seen = new Set<string>()
  const list: string[] = []
  for (const part of raw.split(",")) {
    const trimmed = part.trim()
    const key = trimmed.toLowerCase()
    if (!trimmed || seen.has(key)) continue
    seen.add(key)
    list.push(trimmed)
  }
  return list
}

const SeoModal = ({ open, onOpenChange, seoPage }: SeoModalProps) => {
  const isEditing = Boolean(seoPage)

  const { mutate: createSeoPage, isPending: isCreating } = useCreateSeoPage()
  const { mutate: updateSeoPage, isPending: isUpdating } = useUpdateSeoPage()
  const isPending = isCreating || isUpdating

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SeoFormValues>({
    resolver: zodResolver(seoSchema),
    defaultValues: {
      page_name: "",
      path: "",
      meta_title: "",
      meta_description: "",
      meta_keywords: "",
    },
  })

  // Populate form when editing or resetting
  useEffect(() => {
    if (seoPage && open) {
      reset({
        page_name: seoPage.page_name,
        path: seoPage.path,
        meta_title: seoPage.meta_title,
        meta_description: seoPage.meta_description,
        meta_keywords: seoPage.meta_keywords,
      })
    } else if (!seoPage && open) {
      reset({
        page_name: "",
        path: "",
        meta_title: "",
        meta_description: "",
        meta_keywords: "",
      })
    }
  }, [seoPage, open, reset])

  const livePath = useWatch({ control, name: "path" }) ?? ""
  const liveTitle = useWatch({ control, name: "meta_title" }) ?? ""
  const liveDescription = useWatch({ control, name: "meta_description" }) ?? ""
  const liveKeywords = useWatch({ control, name: "meta_keywords" }) ?? ""

  const titleLen = liveTitle.trim().length
  const descLen = liveDescription.trim().length
  const parsedKeywords = parseKeywordsPreview(liveKeywords)

  const previewPath = seoPage ? seoPage.path : livePath.trim() || "/"

  const handleClose = () => {
    reset()
    onOpenChange(false)
  }

  // Pure declarative mutation calls with zero try/catch (matching CityModal)
  const onSubmit = (data: SeoFormValues) => {
    if (isEditing && seoPage) {
      updateSeoPage(
        {
          id: seoPage.id,
          payload: {
            meta_title: data.meta_title,
            meta_description: data.meta_description,
            meta_keywords: data.meta_keywords,
          },
        },
        { onSuccess: handleClose }
      )
    } else {
      createSeoPage(
        {
          ...data,
          path: data.path.trim().toLowerCase(),
        },
        { onSuccess: handleClose }
      )
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) onOpenChange(nextOpen)
      }}
      onClose={handleClose}
      title={
        isEditing && seoPage ? `Edit SEO — ${seoPage.page_name}` : "Add Page SEO"
      }
      description={
        isEditing
          ? "Update meta title, description, and keywords for this static page."
          : "Configure SEO metadata for a new static public page."
      }
      headerIcon={<Globe className="size-4" />}
      maxWidth="sm:max-w-2xl"
      asForm
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isPending}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isPending}
            className="font-semibold gap-1.5 cursor-pointer"
          >
            {isEditing ? (
              <Save className="size-3.5" />
            ) : (
              <Plus className="size-3.5" />
            )}
            <span>
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Page SEO"}
            </span>
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Page Name & Route Path (disabled in edit mode) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            name="page_name"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                {...field}
                label="Page Name"
                placeholder="e.g. Pricing"
                disabled={isEditing}
                error={errors.page_name?.message}
              />
            )}
          />

          <Controller
            name="path"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                {...field}
                label="Route Path"
                placeholder="e.g. /pricing"
                description={
                  isEditing
                    ? "Route path cannot be changed."
                    : "Must start with / (lowercase, hyphens)"
                }
                disabled={isEditing}
                error={errors.path?.message}
              />
            )}
          />
        </div>

        {/* Meta Title */}
        <Controller
          name="meta_title"
          control={control}
          render={({ field }) => (
            <InputWithLabel
              {...field}
              label="Meta Title"
              placeholder="e.g. Free Business Listing Site in India | OneListy"
              description={
                <span
                  className={cn(
                    "font-medium",
                    titleLen > 0 && titleLen <= 65
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  {titleLen} / 60 recommended characters
                </span>
              }
              error={errors.meta_title?.message}
            />
          )}
        />

        {/* Meta Description */}
        <Controller
          name="meta_description"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              {...field}
              rows={3}
              label="Meta Description"
              placeholder="Concise summary for Google search results..."
              description={
                <span
                  className={cn(
                    "font-medium",
                    descLen > 0 && descLen <= 165
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  {descLen} / 160 recommended characters
                </span>
              }
              error={errors.meta_description?.message}
            />
          )}
        />

        {/* Meta Keywords */}
        <div className="space-y-2">
          <Controller
            name="meta_keywords"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                {...field}
                label="Meta Keywords"
                placeholder="business listing india, free business listing site, OneListy"
                description="Separate multiple keywords with commas."
                error={errors.meta_keywords?.message}
              />
            )}
          />

          {parsedKeywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {parsedKeywords.map((kw) => (
                <Badge
                  key={kw}
                  variant="secondary"
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md"
                >
                  {kw}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Live Google Search Snippet Preview */}
        <div className="rounded-xl border border-border bg-muted/25 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            <Search className="size-3" />
            <span>Google Search Preview</span>
          </div>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 truncate">
            onelisty.com{previewPath === "/" ? "" : previewPath}
          </p>
          <p className="text-sm sm:text-base font-medium text-blue-600 dark:text-blue-400 leading-snug line-clamp-1">
            {liveTitle.trim() || "Page Meta Title | OneListy"}
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {liveDescription.trim() ||
              "Your meta description snippet will appear here in Google search results."}
          </p>
        </div>
      </div>
    </Modal>
  )
}

export default SeoModal
