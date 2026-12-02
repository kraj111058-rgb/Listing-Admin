import AlertModal from "@/components/common/AlertModal"
import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import PopoverMenu from "@/components/common/PopoverMenu"
import { SelectWithLabel } from "@/components/common/SelectWithLabel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PopoverClose } from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ListingApprovalStatus, ListingStatus } from "@/enums"
import { formatDate } from "@/lib/utils"
import {
  useApproveListingFaq,
  useDeleteListingFaq,
  useListingFaqs,
  useListings,
  useRejectListingFaq,
} from "@/hooks/queries"
import type { ListingFaqWithRelations } from "@/types"
import {
  CheckCircle2,
  Clock,
  Eye,
  MoreVertical,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react"
import { useDeferredValue, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import FaqDetailsModal from "./FaqDetailsModal"
import RejectFaqModal from "./RejectFaqModal"

const statusTabs = [
  { label: "All", value: "All" },
  { label: "Approved", value: ListingApprovalStatus.APPROVED },
  { label: "Pending", value: ListingApprovalStatus.PENDING },
  { label: "Rejected", value: ListingApprovalStatus.REJECTED },
]

export const ListingFaqsTable = () => {
  const [page, setPage] = useState(1)
  const pageLimit = 10
  const [searchQuery, setSearchQuery] = useState("")
  const debouncedSearch = useDeferredValue(searchQuery)

  const [searchParams, setSearchParams] = useSearchParams()
  const selectedListing = searchParams.get("listingId") || "ALL"

  const [selectedStatus, setSelectedStatus] = useState<
    ListingApprovalStatus | "All"
  >("All")

  // Modals state
  const [viewDetailsFaq, setViewDetailsFaq] =
    useState<ListingFaqWithRelations | null>(null)
  const [approveConfirmFaq, setApproveConfirmFaq] =
    useState<ListingFaqWithRelations | null>(null)
  const [rejectModalFaq, setRejectModalFaq] =
    useState<ListingFaqWithRelations | null>(null)
  const [deleteModalFaq, setDeleteModalFaq] =
    useState<ListingFaqWithRelations | null>(null)

  // Real Queries
  const { data: faqsData, isLoading } = useListingFaqs({
    page,
    pageLimit,
    search: debouncedSearch,
    approvalStatus:
      selectedStatus !== "All"
        ? (selectedStatus as ListingApprovalStatus)
        : undefined,
    listingId: selectedListing !== "ALL" ? selectedListing : undefined,
  })

    const listingFaqs = faqsData?.data || [];
  const total = faqsData?.total || 0;

  const { data: listingsData } = useListings({
    page: 1,
    pageLimit: 100,
  })

  // Real Mutations
  const { mutate: approveFaq, isPending: isApproving } = useApproveListingFaq()
  const { mutate: rejectFaq, isPending: isRejecting } = useRejectListingFaq()
  const { mutate: deleteFaq, isPending: isDeleting } = useDeleteListingFaq()

  // Dynamic listing filter options
  const listingOptions = useMemo(() => {
    const list = listingsData?.data || []
    const options = [
      { value: "ALL", label: "All Listings" },
      ...list.map((item) => ({
        value: item.id,
        label: item.name,
      })),
    ]

    if (
      selectedListing !== "ALL" &&
      !options.some((opt) => opt.value === selectedListing)
    ) {
      const matchedFaq = faqsData?.data?.find(
        (faq) => faq.listing_id === selectedListing
      )
      options.push({
        value: selectedListing,
        label: matchedFaq?.listing?.name || "Selected Listing",
      })
    }

    return options
  }, [listingsData, selectedListing, faqsData])

  // Filter change handlers (resets page)
  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    setPage(1)
  }

  const handleStatusChange = (val: string) => {
    setSelectedStatus(val as ListingApprovalStatus | "All")
    setPage(1)
  }

  const handleListingChange = (val: string) => {
    const nextParams = new URLSearchParams(searchParams)
    if (val === "ALL") {
      nextParams.delete("listingId")
    } else {
      nextParams.set("listingId", val)
    }
    setSearchParams(nextParams, { replace: true })
    setPage(1)
  }

  // Mutation Handlers
  const handleConfirmApprove = () => {
    if (!approveConfirmFaq) return
    approveFaq(approveConfirmFaq.id, {
      onSuccess: () => {
        setApproveConfirmFaq(null)
      },
    })
  }

  const handleConfirmReject = (reason: string) => {
    if (!rejectModalFaq) return
    rejectFaq(
      { id: rejectModalFaq.id, rejectionReason: reason },
      {
        onSuccess: () => {
          setRejectModalFaq(null)
        },
      }
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteModalFaq) return
    deleteFaq(deleteModalFaq.id, {
      onSuccess: () => {
        setDeleteModalFaq(null)
      },
    })
  }

  const hasActiveFilter = Boolean(
    debouncedSearch || selectedStatus !== "All" || selectedListing !== "ALL"
  )

  const columns = useMemo<ColumnDef<ListingFaqWithRelations>[]>(
    () => [
      // 1. Question & Answer Column
      {
        id: "questionAnswer",
        header: "FAQ (Question & Answer)",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="py-1 min-w-[280px] max-w-[420px] space-y-1">
              <div className="flex items-start gap-1.5 font-bold text-xs sm:text-sm text-foreground leading-snug line-clamp-1 truncate">
                {item.question}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed truncate">
                {item.answer}
              </p>
            </div>
          )
        },
      },

      // 2. Target Listing Column
      {
        id: "targetListing",
        header: "Target Listing",
        cell: ({ row }) => {
          const item = row.original
          const listingName = item.listing?.name || "Unknown Listing"
          const categoryName = item.listing?.category?.name || "Category"
          const cityName = item.listing?.city?.name || ""

          return (
            <div className="min-w-[170px] space-y-0.5">
              <span className="text-xs sm:text-sm font-semibold text-foreground truncate block">
                {listingName}
              </span>
              <span className="text-xs text-muted-foreground truncate block">
                {categoryName}
                {cityName ? ` • ${cityName}` : ""}
              </span>
            </div>
          )
        },
      },

      // 3. Approval Status Column
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original
          switch (item.approval_status) {
            case ListingApprovalStatus.APPROVED:
              return (
                <Badge variant="success" className="rounded-full gap-1">
                  <CheckCircle2 className="size-3" />
                  Approved
                </Badge>
              )
            case ListingApprovalStatus.PENDING:
              return (
                <Badge variant="warning" className="rounded-full gap-1">
                  <Clock className="size-3" />
                  Pending
                </Badge>
              )
            case ListingApprovalStatus.REJECTED:
              return (
                <Badge variant="danger" className="rounded-full gap-1">
                  <XCircle className="size-3" />
                  Rejected
                </Badge>
              )
            default:
              return null
          }
        },
      },

      // 4. Owner Status Column (matches Listings Table format)
      {
        id: "ownerStatus",
        header: "Owner Status",
        cell: ({ row }) => {
          const item = row.original
          const isActive = item.status === ListingStatus.ACTIVE
          return (
            <Badge
              variant={isActive ? "success" : "danger"}
              className="rounded-full gap-1 text-xs font-semibold"
            >
              {isActive ? (
                <>
                  <CheckCircle2 className="size-3" />
                  <span>Active</span>
                </>
              ) : (
                <>
                  <XCircle className="size-3" />
                  <span>Inactive</span>
                </>
              )}
            </Badge>
          )
        },
      },

      // 5. Created Date Column (matches Listings Table)
      {
        id: "createdAt",
        header: "Created Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },

      // 6. Actions Column
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const item = row.original

          return (
            <div className="flex justify-end">
              <PopoverMenu
                trigger={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg hover:bg-muted/60 transition-colors cursor-pointer"
                  >
                    <MoreVertical className="size-4 text-muted-foreground" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                }
                align="end"
                contentClass="w-48 p-1.5"
              >
                <div className="flex flex-col gap-1">
                  {/* View Details */}
                  <PopoverClose asChild>
                    <button
                      onClick={() => setViewDetailsFaq(item)}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-foreground hover:bg-muted/60 transition-colors cursor-pointer text-left w-full"
                    >
                      <Eye className="size-4 text-primary" />
                      <span>View Details</span>
                    </button>
                  </PopoverClose>

                  {/* Approve Action */}
                  {item.approval_status !== ListingApprovalStatus.APPROVED && (
                    <PopoverClose asChild>
                      <button
                        onClick={() => setApproveConfirmFaq(item)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-emerald-600 hover:bg-emerald-500/10 transition-colors cursor-pointer text-left w-full"
                      >
                        <ShieldCheck className="size-4" />
                        <span>Approve FAQ</span>
                      </button>
                    </PopoverClose>
                  )}

                  {/* Reject Action */}
                  {item.approval_status !== ListingApprovalStatus.REJECTED && (
                    <PopoverClose asChild>
                      <button
                        onClick={() => setRejectModalFaq(item)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-amber-600 hover:bg-amber-500/10 transition-colors cursor-pointer text-left w-full"
                      >
                        <ShieldAlert className="size-4" />
                        <span>Reject FAQ</span>
                      </button>
                    </PopoverClose>
                  )}

                  {/* Delete Action */}
                  <PopoverClose asChild>
                    <button
                      onClick={() => setDeleteModalFaq(item)}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-destructive hover:bg-destructive/10 transition-colors cursor-pointer text-left w-full"
                    >
                      <Trash2 className="size-4" />
                      <span>Delete FAQ</span>
                    </button>
                  </PopoverClose>
                </div>
              </PopoverMenu>
            </div>
          )
        },
      },
    ],
    []
  )

  const listingTitle = approveConfirmFaq?.listing?.name || "this listing"

  return (
    <>
      <DataTable
        columns={columns}
        data={listingFaqs}
        total={total}
        currentPage={page}
        pageLimit={pageLimit}
        onPageChange={setPage}
        isLoading={isLoading}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by question or answer..."
        toolbarActions={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Listing Filter Dropdown */}
            <div className="w-full sm:w-52">
              <SelectWithLabel
                value={selectedListing}
                onValueChange={handleListingChange}
                options={listingOptions}
                placeholder="Filter by Listing"
                containerClassName="m-0 p-0"
                triggerClassName="h-9! text-xs font-semibold rounded-lg bg-muted/40 border-border hover:bg-muted/60 transition-colors"
              />
            </div>

            {/* Status Tabs */}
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
                    className="h-7 px-3 text-xs font-semibold rounded-md"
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
            ? "No custom FAQs found matching your search or filters."
            : "No custom FAQs found."
        }
      />

      {/* View Details Modal */}
      <FaqDetailsModal
        open={Boolean(viewDetailsFaq)}
        onOpenChange={(open) => !open && setViewDetailsFaq(null)}
        faq={viewDetailsFaq}
      />

      {/* Reject FAQ Modal */}
      <RejectFaqModal
        open={Boolean(rejectModalFaq)}
        onOpenChange={(open) => !open && setRejectModalFaq(null)}
        faq={rejectModalFaq}
        isLoading={isRejecting}
        onConfirm={handleConfirmReject}
      />

      {/* Approve FAQ Confirmation AlertModal */}
      <AlertModal
        open={Boolean(approveConfirmFaq)}
        onOpenChange={(open) => !open && setApproveConfirmFaq(null)}
        title="Approve Custom FAQ"
        description={`Are you sure you want to approve this FAQ for "${listingTitle}"? It will become publicly visible on the business listing page.`}
        confirmLabel={isApproving ? "Approving..." : "Approve FAQ"}
        confirmVariant="success"
        isLoading={isApproving}
        onConfirm={handleConfirmApprove}
      />

      {/* Delete FAQ Confirmation AlertModal */}
      <AlertModal
        open={Boolean(deleteModalFaq)}
        onOpenChange={(open) => !open && setDeleteModalFaq(null)}
        title="Delete Custom FAQ"
        description={`Are you sure you want to permanently delete this FAQ ("${deleteModalFaq?.question}")? This action cannot be undone.`}
        confirmLabel={isDeleting ? "Deleting..." : "Delete FAQ"}
        confirmVariant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

export default ListingFaqsTable
