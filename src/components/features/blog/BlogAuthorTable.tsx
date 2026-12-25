import { UserAvatar } from "@/components/common"
import AlertModal from "@/components/common/AlertModal"
import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import PopoverMenu from "@/components/common/PopoverMenu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PopoverClose } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BlogAuthorStatus } from "@/enums"
import {
  useBlogAuthors,
  useDeleteBlogAuthor,
  useRemoveFiles,
  useToggleBlogAuthorStatus,
} from "@/hooks/queries"
import { useDebounce } from "@/hooks/useDebounce"
import { cn, formatDate } from "@/lib/utils"
import type { BlogAuthorData } from "@/types"
import { MoreVertical, Pencil, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"

interface BlogAuthorTableProps {
  onEditAuthor: (author: BlogAuthorData) => void
}

const statusTabs = [
  { label: "All", value: "All" },
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
]

const BlogAuthorTable = ({ onEditAuthor }: BlogAuthorTableProps) => {
  const [page, setPage] = useState(1)
  const pageLimit = 10

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("All")
  const [deleteModalAuthor, setDeleteModalAuthor] = useState<BlogAuthorData | null>(null)

  const debouncedSearch = useDebounce(searchQuery, 400)

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value)
    setPage(1)
  }

  const { data: authorData, isLoading } = useBlogAuthors({
    page,
    pageLimit,
    search: debouncedSearch,
    status: selectedStatus,
  })

  const authors = authorData?.data ?? []
  const total = authorData?.total ?? 0
  const hasActiveFilter = Boolean(searchQuery.trim()) || selectedStatus !== "All"

  const { mutate: toggleStatus } = useToggleBlogAuthorStatus()
  const { mutate: deleteAuthor, isPending: isDeleting } = useDeleteBlogAuthor()
  const { mutate: removeFiles } = useRemoveFiles()

  const handleToggleStatus = (id: string, checked?: boolean) => {
    const newStatus =
      checked !== undefined
        ? checked
          ? BlogAuthorStatus.ACTIVE
          : BlogAuthorStatus.INACTIVE
        : BlogAuthorStatus.ACTIVE

    toggleStatus({ id, status: newStatus })
  }

  const handleConfirmDelete = () => {
    if (!deleteModalAuthor) return

    const avatarToRemove = deleteModalAuthor.avatar
    deleteAuthor(deleteModalAuthor.id, {
      onSuccess: () => {
        if (avatarToRemove) {
          removeFiles({ fileUrls: [avatarToRemove] })
        }
        setDeleteModalAuthor(null)
      },
    })
  }

  const columns = useMemo<ColumnDef<BlogAuthorData>[]>(
    () => [
      {
        id: "author",
        header: "Author",
        cell: ({ row }) => {
          const author = row.original
          return (
            <div className="flex items-center gap-3 py-1 min-w-[220px]">
              <UserAvatar
                name={author.name}
                src={author.avatar || undefined}
                className="size-10 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <span className="text-sm font-semibold text-foreground block truncate">
                  {author.name}
                </span>
                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                  {author.role}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        id: "blogCount",
        header: "Assigned Blogs",
        cell: ({ row }) => {
          const count = row.original.blogs?.[0]?.count ?? 0
          return (
            <Badge
              variant="outline"
              className="text-xs font-semibold rounded-lg px-2.5 py-0.5 bg-muted/40 border-border"
            >
              {count} {count > 1 ? "Blogs" : "Blog"}
            </Badge>
          )
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const author = row.original
          const isActive = author.status === "Active"

          return (
            <div className="flex items-center gap-2.5">
              <Switch
                checked={isActive}
                onCheckedChange={(checked) => handleToggleStatus(author.id, checked)}
                className="data-[checked]:bg-emerald-600 data-[checked]:hover:bg-emerald-700 cursor-pointer"
              />
              <span
                className={cn(
                  "text-xs font-semibold select-none",
                  isActive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                )}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
          )
        },
      },
      {
        id: "createdAt",
        header: "Created Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const author = row.original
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
                      onClick={() => onEditAuthor(author)}
                      className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold hover:bg-primary/10 hover:text-primary text-foreground cursor-pointer rounded-lg transition-colors group"
                    >
                      <Pencil className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                      <span>Edit Author</span>
                    </Button>
                  </PopoverClose>

                  <PopoverClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteModalAuthor(author)}
                      className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer rounded-lg transition-colors group"
                    >
                      <Trash2 className="size-3.5 text-destructive transition-colors" />
                      <span>Delete Author</span>
                    </Button>
                  </PopoverClose>
                </div>
              </PopoverMenu>
            </div>
          )
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [authors]
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={authors}
        isLoading={isLoading}
        searchPlaceholder="Search authors by name or role..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        total={total}
        currentPage={page}
        onPageChange={setPage}
        pageLimit={pageLimit}
        toolbarActions={
          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              value={selectedStatus}
              onValueChange={handleStatusChange}
              className="self-start sm:self-auto"
            >
              <TabsList className="h-9 p-1 bg-muted/40 border border-border rounded-lg gap-1">
                {statusTabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="h-7 px-3 text-xs font-semibold rounded-lg"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        }
        emptyMessage={
          hasActiveFilter
            ? "No authors found matching your criteria."
            : "No authors found."
        }
      />

      <AlertModal
        open={!!deleteModalAuthor}
        onOpenChange={(open) => {
          if (!isDeleting && !open) {
            setDeleteModalAuthor(null)
          }
        }}
        title="Delete Author?"
        description={
          deleteModalAuthor
            ? `Are you sure you want to permanently delete "${deleteModalAuthor.name}"? Authors assigned to existing blogs cannot be deleted.`
            : "Are you sure you want to delete this author?"
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete Author"}
        confirmVariant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

export default BlogAuthorTable
