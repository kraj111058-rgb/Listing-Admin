import AlertModal from "@/components/common/AlertModal"
import AppTooltip from "@/components/common/AppTooltip"
import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import PopoverMenu from "@/components/common/PopoverMenu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PopoverClose } from "@/components/ui/popover"
import { useDeleteSeoPage, useSeoPages } from "@/hooks/queries"
import { useDebounce } from "@/hooks/useDebounce"
import { cn } from "@/lib/utils"
import type { SeoPageData } from "@/types"
import { Globe, MoreVertical, Pencil, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"

interface SeoPagesTableProps {
  onEditSeo: (seoPage: SeoPageData) => void
}

function parseKeywords(raw: string): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const part of raw.split(",")) {
    const trimmed = part.trim()
    const key = trimmed.toLowerCase()
    if (!trimmed || seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }
  return result
}

const SeoPagesTable = ({ onEditSeo }: SeoPagesTableProps) => {
  const [page, setPage] = useState(1)
  const pageLimit = 10
  const [searchQuery, setSearchQuery] = useState("")
  const [deleteModalPage, setDeleteModalPage] = useState<SeoPageData | null>(
    null
  )

  const debouncedSearch = useDebounce(searchQuery, 400)

  // Queries & Mutations
  const { data: seoData, isLoading } = useSeoPages({
    page,
    pageLimit,
    search: debouncedSearch,
  })

  const seoPages = seoData?.data ?? []
  const total = seoData?.total ?? 0
  const hasActiveFilter = Boolean(searchQuery.trim())

  const { mutate: deleteSeoPage, isPending: isDeleting } = useDeleteSeoPage()

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setPage(1)
  }

  const handleConfirmDelete = () => {
    if (!deleteModalPage) return
    deleteSeoPage(deleteModalPage.id, {
      onSuccess: () => setDeleteModalPage(null),
    })
  }

  const columns = useMemo<ColumnDef<SeoPageData>[]>(
    () => [
      {
        id: "page",
        header: "Page",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-start gap-2.5 min-w-[180px] py-0.5">
              <div className="size-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <Globe className="size-4" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-semibold text-foreground block">
                  {item.page_name}
                </span>
                <code className="text-[11px] font-mono text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded mt-1 inline-block">
                  {item.path}
                </code>
              </div>
            </div>
          )
        },
      },
      {
        id: "meta_title",
        header: "Meta Title",
        cell: ({ row }) => {
          const title = row.original.meta_title.trim()
          const len = title.length
          const isOptimal = len > 0 && len <= 65
          return (
            <div className="w-60 flex flex-col items-start gap-1 whitespace-normal">
              <AppTooltip label={title}>
                <p className="w-60 text-xs sm:text-sm font-medium text-foreground line-clamp-2 leading-snug wrap-break-word cursor-default">
                  {title || "—"}
                </p>
              </AppTooltip>
              <span
                className={cn(
                  "inline-block text-[11px] font-semibold",
                  isOptimal
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                )}
              >
                {len} chars
              </span>
            </div>
          )
        },
      },
      {
        id: "meta_description",
        header: "Meta Description",
        cell: ({ row }) => {
          const desc = row.original.meta_description.trim()
          const len = desc.length
          const isOptimal = len > 0 && len <= 165
          return (
            <div className="w-76.5 flex flex-col items-start gap-1 whitespace-normal">
              <AppTooltip label={desc}>
                <p className="w-76.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed wrap-break-word cursor-default">
                  {desc || "—"}
                </p>
              </AppTooltip>
              <span
                className={cn(
                  "inline-block text-[11px] font-semibold",
                  isOptimal
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                )}
              >
                {len} chars
              </span>
            </div>
          )
        },
      },
      {
        id: "meta_keywords",
        header: "Keywords",
        cell: ({ row }) => {
          const keywords = parseKeywords(row.original.meta_keywords)
          const visible = keywords.slice(0, 2)
          const remaining = keywords.length - visible.length
          return (
            <div className="w-52.5 whitespace-normal">
              <AppTooltip label={keywords.join(", ")}>
                <div className="flex flex-wrap items-center gap-1 cursor-default">
                  {visible.map((kw) => (
                    <Badge
                      key={kw}
                      variant="secondary"
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md max-w-37.5 truncate"
                    >
                      {kw}
                    </Badge>
                  ))}
                  {remaining > 0 && (
                    <Badge
                      variant="outline"
                      className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md text-muted-foreground"
                    >
                      +{remaining}
                    </Badge>
                  )}
                </div>
              </AppTooltip>
            </div>
          )
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center justify-end">
              <PopoverMenu
                align="end"
                contentClass="w-38"
                trigger={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                  >
                    <MoreVertical className="size-4" />
                  </Button>
                }
              >
                <div className="flex flex-col gap-0.5">
                  <PopoverClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onEditSeo(item)}
                      className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold text-foreground cursor-pointer rounded-lg transition-colors group"
                    >
                      <Pencil className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      <span>Edit SEO</span>
                    </Button>
                  </PopoverClose>

                  <PopoverClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteModalPage(item)}
                      className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer rounded-lg transition-colors group"
                    >
                      <Trash2 className="size-3.5 text-destructive transition-colors" />
                      <span>Delete SEO</span>
                    </Button>
                  </PopoverClose>
                </div>
              </PopoverMenu>
            </div>
          )
        },
      },
    ],
    [onEditSeo]
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={seoPages}
        isLoading={isLoading}
        searchPlaceholder="Search pages by name, path, title or keyword..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        total={total}
        currentPage={page}
        onPageChange={setPage}
        pageLimit={pageLimit}
        emptyMessage={
          hasActiveFilter
            ? `No static pages matching "${searchQuery}".`
            : "No static SEO pages added yet."
        }
      />

      <AlertModal
        open={!!deleteModalPage}
        onOpenChange={(open) => {
          if (!isDeleting && !open) setDeleteModalPage(null)
        }}
        title="Delete Page SEO"
        description={
          deleteModalPage
            ? `Are you sure you want to remove SEO settings for "${deleteModalPage.page_name}" (${deleteModalPage.path})?`
            : ""
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete SEO"}
        isLoading={isDeleting}
        confirmVariant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

export default SeoPagesTable
