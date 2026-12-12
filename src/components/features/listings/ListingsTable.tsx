import AlertModal from "@/components/common/AlertModal"
import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import PopoverMenu from "@/components/common/PopoverMenu"
import { SelectWithLabel } from "@/components/common/SelectWithLabel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PopoverClose } from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ListingApprovalStatus,
  ListingPaymentStatus,
  ListingPlanTier,
  ListingStatus,
} from "@/enums"
import {
  useApproveListing,
  useDeleteListing,
  useListings,
  useRejectListing,
  useRemoveFiles,
  useUsers,
} from "@/hooks/queries"
import { useDebounce } from "@/hooks/useDebounce"
import { formatDate, isPlanExpired } from "@/lib/utils"
import type { ListingWithRelations } from "@/types"
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Eye,
  HelpCircle,
  MapPin,
  MoreVertical,
  Package,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  XCircle,
} from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { RejectListingModal } from "./RejectListingModal"

const statusTabs = [
  { label: "All", value: "All" },
  { label: "Approved", value: ListingApprovalStatus.APPROVED },
  { label: "Pending", value: ListingApprovalStatus.PENDING },
  { label: "Rejected", value: ListingApprovalStatus.REJECTED },
]

const ListingsTable = () => {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const pageLimit = 10
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("All")
  const [selectedUser, setSelectedUser] = useState("ALL")

  const debouncedSearch = useDebounce(searchQuery.trim(), 400)

  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setPage(1)
  }

  const handleStatusChange = (val: string) => {
    setSelectedStatus(val)
    setPage(1)
  }

  const handleUserChange = (val: string) => {
    setSelectedUser(val)
    setPage(1)
  }

  // Queries & Mutations
  const { data: listingsData, isLoading } = useListings({
    page,
    pageLimit,
    search: debouncedSearch,
    approvalStatus: selectedStatus as ListingApprovalStatus | "All",
    userId: selectedUser !== "ALL" ? selectedUser : undefined,
  })

  const listings = listingsData?.data ?? []
  const total = listingsData?.total ?? 0

  const { data: usersData } = useUsers();
  const { mutate: approveListing, isPending: isApproving } = useApproveListing()
  const { mutate: rejectListing, isPending: isRejecting } = useRejectListing()
  const { mutate: deleteListing, isPending: isDeleting } = useDeleteListing()
  const { mutate: removeFiles } = useRemoveFiles()

  // Modal states
  const [statusConfirmItem, setStatusConfirmItem] =
    useState<ListingWithRelations | null>(null)
  const [rejectModalItem, setRejectModalItem] =
    useState<ListingWithRelations | null>(null)
  const [deleteModalItem, setDeleteModalItem] =
    useState<ListingWithRelations | null>(null)

  // User/owner dropdown options
  const userOptions = useMemo(() => {
    const list = usersData?.data || []
    return [
      { value: "ALL", label: "All Users" },
      ...list.map((u) => ({
        value: u.id,
        label: u.name || u.email,
      })),
    ]
  }, [usersData])

  // Handlers
  const handleConfirmApprove = () => {
    if (!statusConfirmItem) return
    approveListing(statusConfirmItem.id, {
      onSuccess: () => {
        setStatusConfirmItem(null)
      },
    })
  }

  const handleConfirmReject = (reason: string) => {
    if (!rejectModalItem) return
    rejectListing(
      { id: rejectModalItem.id, reason },
      {
        onSuccess: () => {
          setRejectModalItem(null)
        },
      }
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteModalItem) return
    const filesToRemove = [
      deleteModalItem.logo,
      ...(deleteModalItem.gallery || []),
    ].filter(Boolean) as string[]

    deleteListing(deleteModalItem.id, {
      onSuccess: () => {
        if (filesToRemove.length > 0) {
          removeFiles({ fileUrls: filesToRemove })
        }
        setDeleteModalItem(null)
      },
    })
  }

  const hasActiveFilter = Boolean(
    debouncedSearch || selectedStatus !== "All" || selectedUser !== "ALL"
  )

  const columns = useMemo<ColumnDef<ListingWithRelations>[]>(
    () => [
      // 1. Business Column
      {
        id: "business",
        header: "Business",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-3 py-1 min-w-[240px]">
              {item.logo ? (
                <img
                  src={item.logo}
                  alt={item.name}
                  className="size-10 rounded-lg object-cover border border-border shrink-0 shadow-2xs"
                />
              ) : (
                <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-border shrink-0">
                  <Building2 className="size-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span
                  onClick={() => navigate(`/listings/${item.id}`)}
                  className="text-xs sm:text-sm font-semibold text-foreground truncate block hover:text-primary transition-colors cursor-pointer"
                >
                  {item.name}
                </span>
                <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  {item.category?.name && (
                    <Badge variant="info" className="text-[11px] font-semibold py-0 px-1.5">
                      {item.category.name}
                    </Badge>
                  )}
                  <span>•</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                    <Star className="size-3 fill-amber-500 text-amber-500" />
                    {item.rating || 0}
                  </span>
                  <span className="text-muted-foreground/70">
                    ({item.reviews_count || 0})
                  </span>
                </div>
              </div>
            </div>
          )
        },
      },

      // 2. Owner Column
      {
        id: "owner",
        header: "Owner",
        cell: ({ row }) => {
          const item = row.original
          const ownerName = item.user?.name;
          const ownerEmail = item.user?.email || item.email
          return (
            <div className="min-w-[140px] space-y-0.5">
              <span className="text-xs sm:text-sm font-semibold text-foreground truncate block">
                {ownerName}
              </span>
              <span className="text-xs text-muted-foreground truncate block">
                {ownerEmail}
              </span>
            </div>
          )
        },
      },

      // 3. Map Location Column
      {
        id: "location",
        header: "Location",
        cell: ({ row }) => {
          const item = row.original
          const lat = item.latitude
          const lng = item.longitude
          const hasCoords = lat !== null && lat !== undefined && lng !== null && lng !== undefined
          const mapUrl = hasCoords
            ? `https://www.google.com/maps?q=${lat},${lng}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${item.address || ""}, ${item.city?.name || ""}`
              )}`

          return (
            <div className="min-w-[130px]">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10 border border-primary/20 transition-all cursor-pointer group"
                title={`Open Google Maps`}
              >
                <MapPin className="size-3.5 text-primary group-hover:scale-110 transition-transform" />
                <span>View on Map</span>
                <ExternalLink className="size-3 text-primary/70" />
              </a>
            </div>
          )
        },
      },

      // 4. Plan Column
      {
        id: "plan",
        header: "Plan",
        cell: ({ row }) => {
          const item = row.original
          const planName = item.plan?.name || item.plan_tier
          const isExpired =
            item.approval_status === ListingApprovalStatus.APPROVED &&
            isPlanExpired(item.plan_expires_at)

          const isPro =
            item.plan_tier === ListingPlanTier.FEATURED_PRO ||
            planName.toLowerCase().includes("pro")
          const isFeatured =
            item.plan_tier === ListingPlanTier.FEATURED ||
            planName.toLowerCase().includes("featured")

          return (
            <div className="min-w-[125px] space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                {isPro ? (
                  <Badge variant="info" className="gap-1 text-xs font-semibold px-2 py-0.5 shadow-2xs">
                    <Crown className="size-3 text-primary" />
                    {planName}
                  </Badge>
                ) : isFeatured ? (
                  <Badge variant="warning" className="gap-1 text-xs font-semibold px-2 py-0.5 shadow-2xs">
                    <Crown className="size-3 text-amber-600" />
                    {planName}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs font-medium px-2 py-0.5">
                    {planName || "Free"}
                  </Badge>
                )}

                {isExpired && (
                  <Badge variant="danger" className="font-semibold px-2 py-0.5 shadow-2xs">
                    Expired
                  </Badge>
                )}
              </div>

              {item.plan_expires_at ? (
                <span
                  className={`text-[11px] block whitespace-nowrap font-medium ${
                    isExpired ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {isExpired ? "Expired on " : "Expires: "}
                  {formatDate(item.plan_expires_at, { showTime: false })}
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground/70 block">
                  {item.approval_status === ListingApprovalStatus.PENDING
                    ? "Pending Approval"
                    : "—"}
                </span>
              )}
            </div>
          )
        },
      },

      // 5. Services & Products Column
      {
        id: "servicesProducts",
        header: "Services & Products",
        cell: ({ row }) => {
          const item = row.original
          const servicesCount = item.services_products?.[0]?.count ?? 0

          return (
            <Link
              to={`/services-products?listingId=${item.id}`}
              title={`View ${servicesCount} service${servicesCount === 1 ? "" : "s"} / product${servicesCount === 1 ? "" : "s"} for ${item.name}`}
              className="inline-flex group"
            >
              <Badge
                variant="secondary"
                className="text-xs font-semibold px-2 py-0.5 border-border gap-1 cursor-pointer group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 transition-colors"
              >
                <Package className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span>{servicesCount}</span>
              </Badge>
            </Link>
          )
        },
      },

      // FAQs Column
      {
        id: "faqs",
        header: "FAQs",
        cell: ({ row }) => {
          const item = row.original
          const faqsCount = item.faqs?.[0]?.count ?? 0

          return (
            <Link
              to={`/listing-faqs?listingId=${item.id}`}
              title={`View ${faqsCount} FAQ${faqsCount === 1 ? "" : "s"} for ${item.name}`}
              className="inline-flex group"
            >
              <Badge
                variant="secondary"
                className="text-xs font-semibold px-2 py-0.5 border-border gap-1 cursor-pointer group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 transition-colors"
              >
                <HelpCircle className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span>{faqsCount}</span>
              </Badge>
            </Link>
          )
        },
      },

      // 6. Views Column
      {
        id: "views",
        header: "Views",
        cell: ({ row }) => {
          const views = row.original.views || 0
          return (
            <div className="flex items-center gap-1 text-xs font-semibold text-foreground font-mono">
              <Eye className="size-3.5 text-muted-foreground/70" />
              <span>{views.toLocaleString()}</span>
            </div>
          )
        },
      },

      // 6. Approval Status Column
      {
        id: "approvalStatus",
        header: "Approval Status",
        cell: ({ row }) => {
          const status = row.original.approval_status
          switch (status) {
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
              return <Badge variant="secondary">{status}</Badge>
          }
        },
      },

      // Payment Status Column
      {
        id: "paymentStatus",
        header: "Payment Status",
        cell: ({ row }) => {
          const item = row.original
          if (item.plan_tier === ListingPlanTier.FREE || !item.payment_status) {
            return (
              <span className="text-muted-foreground font-bold text-sm px-2 select-none">
                —
              </span>
            )
          }

          switch (item.payment_status) {
            case ListingPaymentStatus.PAID:
              return (
                <Badge variant="success" className="rounded-full gap-1">
                  <CheckCircle2 className="size-3" />
                  Paid
                </Badge>
              )
            case ListingPaymentStatus.PENDING:
              return (
                <Badge variant="warning" className="rounded-full gap-1">
                  <Clock className="size-3" />
                  Pending
                </Badge>
              )
            case ListingPaymentStatus.UNPAID:
              return (
                <Badge variant="warning" className="rounded-full gap-1">
                  <AlertCircle className="size-3" />
                  Unpaid
                </Badge>
              )
            case ListingPaymentStatus.REJECTED:
              return (
                <Badge variant="danger" className="rounded-full gap-1">
                  <XCircle className="size-3" />
                  Rejected
                </Badge>
              )
            default:
              return <Badge variant="secondary">{item.payment_status}</Badge>
          }
        },
      },

      // 7. Owner Active / Inactive Status Column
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

      // 8. Created Date Column
      {
        id: "createdAt",
        header: "Created Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },

      // 9. Actions Column
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original
          const isApproved = item.approval_status === ListingApprovalStatus.APPROVED
          const isRejected = item.approval_status === ListingApprovalStatus.REJECTED
          const isPaymentPendingVerification =
            item.plan_tier !== ListingPlanTier.FREE &&
            item.payment_status !== ListingPaymentStatus.PAID

          return (
            <div className="flex items-center justify-end">
              <PopoverMenu
                align="end"
                contentClass="w-48 p-1.5"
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
                      onClick={() => navigate(`/listings/${item.id}`)}
                      className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold hover:bg-primary/10 hover:text-primary text-foreground cursor-pointer rounded-lg transition-colors group"
                    >
                      <Eye className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                      <span>View Details</span>
                    </Button>
                  </PopoverClose>

                  {!isApproved && (
                    <PopoverClose asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isPaymentPendingVerification}
                        title={
                          isPaymentPendingVerification
                            ? "Verify payment in Payments before approving a paid listing"
                            : undefined
                        }
                        onClick={() => setStatusConfirmItem(item)}
                        className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 text-foreground cursor-pointer rounded-lg transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShieldCheck className="size-3.5 text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                        <span>Approve Listing</span>
                      </Button>
                    </PopoverClose>
                  )}

                  {!isRejected && (
                    <PopoverClose asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRejectModalItem(item)}
                        className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold hover:bg-destructive/10 hover:text-destructive text-foreground cursor-pointer rounded-lg transition-colors group"
                      >
                        <ShieldAlert className="size-3.5 text-muted-foreground group-hover:text-destructive transition-colors" />
                        <span>Reject Listing</span>
                      </Button>
                    </PopoverClose>
                  )}

                  <PopoverClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteModalItem(item)}
                      className="w-full justify-start gap-2 h-8 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer rounded-lg transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete Listing</span>
                    </Button>
                  </PopoverClose>
                </div>
              </PopoverMenu>
            </div>
          )
        },
      },
    ],
    [navigate]
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={listings}
        total={total}
        currentPage={page}
        pageLimit={pageLimit}
        onPageChange={setPage}
        isLoading={isLoading}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by name, slug or address..."
        toolbarActions={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="w-full sm:w-50">
              <SelectWithLabel
                value={selectedUser}
                onValueChange={handleUserChange}
                options={userOptions}
                placeholder="Filter by User"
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
            ? "No listings found matching your criteria."
            : "No listings found."
        }
      />

      {/* Status Change Confirmation Modal (Approve) */}
      <AlertModal
        open={Boolean(statusConfirmItem)}
        onOpenChange={(open) => !open && setStatusConfirmItem(null)}
        title="Approve Listing"
        description={`Are you sure you want to approve "${statusConfirmItem?.name}"? This listing will become verified and live.`}
        confirmLabel={isApproving ? "Approving..." : "Approve Listing"}
        confirmVariant="success"
        isLoading={isApproving}
        onConfirm={handleConfirmApprove}
      />

      {/* Reject Listing Modal with Required Reason Textarea */}
      <RejectListingModal
        open={Boolean(rejectModalItem)}
        onOpenChange={(open) => !open && setRejectModalItem(null)}
        listing={rejectModalItem}
        isLoading={isRejecting}
        onConfirm={handleConfirmReject}
      />

      {/* Delete Confirmation Modal */}
      <AlertModal
        open={Boolean(deleteModalItem)}
        onOpenChange={(open) => !open && setDeleteModalItem(null)}
        title="Delete Listing"
        description={`Are you sure you want to permanently delete "${deleteModalItem?.name}"? All associated data and images will be permanently removed.`}
        confirmLabel={isDeleting ? "Deleting..." : "Delete Listing"}
        confirmVariant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

export default ListingsTable
