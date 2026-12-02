import AlertModal from "@/components/common/AlertModal"
import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import PopoverMenu from "@/components/common/PopoverMenu"
import { SelectWithLabel } from "@/components/common/SelectWithLabel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PopoverClose } from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ListingStatus } from "@/enums"
import {
  useDeleteListingService,
  useListings,
  useListingServices,
  useRemoveFile,
  useToggleListingServiceStatus,
} from "@/hooks/queries"
import { useDebounce } from "@/hooks/useDebounce"
import { cn, formatDate } from "@/lib/utils"
import type { ListingServiceProductWithRelations } from "@/types"
import {
  CheckCircle2,
  Eye,
  MoreVertical,
  Package,
  Power,
  PowerOff,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import ServiceProductDetailsModal from "./ServiceProductDetailsModal"

const statusTabs = [
  { label: "All", value: "All" },
  { label: "Active", value: ListingStatus.ACTIVE },
  { label: "Inactive", value: ListingStatus.INACTIVE },
]

function formatPriceCell(price?: number | null) {
  if (price === undefined || price === null) {
    return (
      <span className="text-xs text-muted-foreground italic font-medium">
        Quote on Request
      </span>
    )
  }
  if (Number(price) === 0) {
    return (
      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
        Free
      </span>
    )
  }
  return (
    <span className="text-xs sm:text-sm font-bold text-foreground">
      ₹{Number(price).toLocaleString("en-IN")}
    </span>
  )
}

const ServicesProductsTable = () => {
  const [page, setPage] = useState(1)
  const pageLimit = 10
  const [searchQuery, setSearchQuery] = useState("")
  const debouncedSearch = useDebounce(searchQuery.trim(), 400)

  const [searchParams, setSearchParams] = useSearchParams()
  const selectedListing = searchParams.get("listingId") || "ALL"
  const [selectedStatus, setSelectedStatus] = useState<ListingStatus | "All">(
    "All"
  )

  // Modals state
  const [selectedItem, setSelectedItem] =
    useState<ListingServiceProductWithRelations | null>(null)
  const [statusConfirmItem, setStatusConfirmItem] =
    useState<ListingServiceProductWithRelations | null>(null)
  const [deleteConfirmItem, setDeleteConfirmItem] =
    useState<ListingServiceProductWithRelations | null>(null)

  // Queries & Mutations
  const { data: servicesData, isLoading } = useListingServices({
    page,
    pageLimit,
    search: debouncedSearch,
    status:
      selectedStatus !== "All"
        ? (selectedStatus as ListingStatus)
        : undefined,
    listingId: selectedListing !== "ALL" ? selectedListing : undefined,
  })

  const items = servicesData?.data ?? []
  const total = servicesData?.total ?? 0

  const { data: listingsData } = useListings({
    page: 1,
    pageLimit: 100,
  })

  const { mutate: toggleStatus, isPending: isToggling } =
    useToggleListingServiceStatus()
  const { mutate: deleteService, isPending: isDeleting } =
    useDeleteListingService()
  const { mutate: removeFile } = useRemoveFile()

  // Listing dropdown options with fallback if URL-selected listing isn't in page 1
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
      const matched = servicesData?.data?.find(
        (svc) => svc.listing_id === selectedListing
      )
      options.push({
        value: selectedListing,
        label: matched?.listing?.name || "Selected Listing",
      })
    }

    return options
  }, [listingsData, selectedListing, servicesData])

  // Handlers
  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    setPage(1)
  }

  const handleStatusChange = (val: string) => {
    setSelectedStatus(val as ListingStatus | "All")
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

  const handleConfirmStatusToggle = () => {
    if (!statusConfirmItem) return
    const nextStatus =
      statusConfirmItem.status === ListingStatus.ACTIVE
        ? ListingStatus.INACTIVE
        : ListingStatus.ACTIVE

    toggleStatus(
      { id: statusConfirmItem.id, status: nextStatus },
      {
        onSuccess: () => {
          setStatusConfirmItem(null)
        },
      }
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteConfirmItem) return
    const imageToDelete = deleteConfirmItem.image

    deleteService(deleteConfirmItem.id, {
      onSuccess: () => {
        if (imageToDelete) {
          removeFile({ fileUrl: imageToDelete })
        }
        setDeleteConfirmItem(null)
      },
    })
  }

  const hasActiveFilter = Boolean(
    debouncedSearch || selectedStatus !== "All" || selectedListing !== "ALL"
  )

  const columns = useMemo<ColumnDef<ListingServiceProductWithRelations>[]>(
    () => [
      {
        id: "product",
        header: "Service / Product",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-3 py-1 min-w-[240px]">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-10 rounded-lg object-cover border border-border shrink-0"
                />
              ) : (
                <div className="size-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground border border-border shrink-0">
                  <Package className="size-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="text-xs sm:text-sm font-semibold text-foreground truncate block">
                  {item.name}
                </span>
                <span className="text-xs text-muted-foreground truncate block mt-0.5">
                  {item.category}
                </span>
              </div>
            </div>
          )
        },
      },
      {
        id: "owner",
        header: "Owner",
        cell: ({ row }) => {
          const item = row.original
          const ownerName =
            item.user?.name || item.listing?.user?.name || "Owner"
          const ownerEmail = item.user?.email || item.listing?.user?.email || ""

          return (
            <div className="min-w-[140px] space-y-0.5">
              <span className="text-xs sm:text-sm font-semibold text-foreground truncate block">
                {ownerName}
              </span>
              {ownerEmail && (
                <span className="text-xs text-muted-foreground truncate block">
                  {ownerEmail}
                </span>
              )}
            </div>
          )
        },
      },
      {
        id: "targetListing",
        header: "Target Listing",
        cell: ({ row }) => {
          const item = row.original
          const listingName = item.listing?.name || "Business Listing"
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
      {
        id: "price",
        header: "Price",
        cell: ({ row }) => (
          <div className="min-w-[110px]">
            {formatPriceCell(row.original.price)}
          </div>
        ),
      },
      {
        id: "popular",
        header: "Tag",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="min-w-[100px]">
              {item.popular ? (
                <Badge
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 gap-1 rounded-full",
                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                  )}
                >
                  <Sparkles className="size-3" />
                  <span>Popular</span>
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-xs font-medium text-muted-foreground px-2 py-0.5 rounded-full"
                >
                  Standard
                </Badge>
              )}
            </div>
          )
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original
          const isActive = item.status === ListingStatus.ACTIVE
          return (
            <Badge
              variant={isActive ? "success" : "danger"}
              className="rounded-full"
            >
              {isActive ? (
                <CheckCircle2 className="size-3" />
              ) : (
                <XCircle className="size-3" />
              )}
              {item.status}
            </Badge>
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
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const item = row.original
          const isActive = item.status === ListingStatus.ACTIVE

          return (
            <div className="flex justify-end">
              <PopoverMenu
                trigger={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg hover:bg-muted/60 transition-colors cursor-pointer"
                  >
                    <MoreVertical className="size-4 text-muted-foreground" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                }
                align="end"
                contentClass="w-44 p-1.5"
              >
                <div className="flex flex-col gap-1">
                  {/* View Details */}
                  <PopoverClose asChild>
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-foreground hover:bg-muted/60 transition-colors cursor-pointer text-left w-full"
                    >
                      <Eye className="size-4 text-primary" />
                      <span>View Details</span>
                    </button>
                  </PopoverClose>

                  {/* Status Control (Activate / Inactivate) */}
                  <PopoverClose asChild>
                    <button
                      type="button"
                      onClick={() => setStatusConfirmItem(item)}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer text-left w-full",
                        isActive
                          ? "text-amber-600 hover:bg-amber-500/10"
                          : "text-emerald-600 hover:bg-emerald-500/10"
                      )}
                    >
                      {isActive ? (
                        <>
                          <PowerOff className="size-4" />
                          <span>Inactivate</span>
                        </>
                      ) : (
                        <>
                          <Power className="size-4" />
                          <span>Activate</span>
                        </>
                      )}
                    </button>
                  </PopoverClose>

                  {/* Delete Service / Product */}
                  <PopoverClose asChild>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmItem(item)}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-destructive hover:bg-destructive/10 transition-colors cursor-pointer text-left w-full"
                    >
                      <Trash2 className="size-4" />
                      <span>Delete</span>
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

  const nextStatusLabel =
    statusConfirmItem?.status === ListingStatus.ACTIVE
      ? ListingStatus.INACTIVE
      : ListingStatus.ACTIVE

  return (
    <>
      <DataTable
        columns={columns}
        data={items}
        total={total}
        currentPage={page}
        pageLimit={pageLimit}
        onPageChange={setPage}
        isLoading={isLoading}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by name, category or description..."
        toolbarActions={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="w-full sm:w-50">
              <SelectWithLabel
                value={selectedListing}
                onValueChange={handleListingChange}
                options={listingOptions}
                placeholder="Filter by Listing"
                containerClassName="m-0 p-0"
                triggerClassName="h-9! text-xs font-semibold rounded-lg bg-muted/40 border-border hover:bg-muted/60 transition-colors"
              />
            </div>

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
            ? "No services or products found matching your search or filters."
            : "No services or products found."
        }
      />

      {/* View Details Modal */}
      <ServiceProductDetailsModal
        open={Boolean(selectedItem)}
        onOpenChange={(open) => !open && setSelectedItem(null)}
        item={selectedItem}
      />

      {/* Status Control Confirmation Modal */}
      <AlertModal
        open={Boolean(statusConfirmItem)}
        onOpenChange={(open) => !isToggling && !open && setStatusConfirmItem(null)}
        title={`${nextStatusLabel === ListingStatus.ACTIVE ? "Activate" : "Inactivate"} Service / Product`}
        description={`Are you sure you want to mark "${statusConfirmItem?.name}" as ${nextStatusLabel}?`}
        confirmLabel={
          isToggling
            ? "Updating..."
            : nextStatusLabel === ListingStatus.ACTIVE
            ? "Activate"
            : "Inactivate"
        }
        confirmVariant={
          nextStatusLabel === ListingStatus.ACTIVE ? "success" : "destructive"
        }
        isLoading={isToggling}
        onConfirm={handleConfirmStatusToggle}
      />

      {/* Delete Confirmation Modal */}
      <AlertModal
        open={Boolean(deleteConfirmItem)}
        onOpenChange={(open) => !isDeleting && !open && setDeleteConfirmItem(null)}
        title="Delete Service / Product"
        description={`Are you sure you want to permanently delete "${deleteConfirmItem?.name}"? Its uploaded image will also be removed.`}
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        confirmVariant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

export default ServicesProductsTable
