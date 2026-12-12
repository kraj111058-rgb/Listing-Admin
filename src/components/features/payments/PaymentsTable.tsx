import { PopoverMenu, UserAvatar } from "@/components/common"
import AlertModal from "@/components/common/AlertModal"
import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import { SelectWithLabel } from "@/components/common/SelectWithLabel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PopoverClose } from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PaymentStatus } from "@/enums"
import {
  useApprovePayment,
  useListings,
  usePayments,
  useRejectPayment,
} from "@/hooks/queries"
import { useDebounce } from "@/hooks/useDebounce"
import { cn, formatDate } from "@/lib/utils"
import type { PaymentWithRelations } from "@/types"
import {
  CheckCircle2,
  Clock,
  Eye,
  MoreVertical,
  XCircle,
} from "lucide-react"
import { useMemo, useState } from "react"
import PaymentDetailsModal from "./PaymentDetailsModal"
import RejectPaymentModal from "./RejectPaymentModal"

const statusTabs = [
  { label: "All", value: "All" },
  { label: "Pending", value: PaymentStatus.PENDING },
  { label: "Paid", value: PaymentStatus.PAID },
  { label: "Rejected", value: PaymentStatus.REJECTED },
]

const PaymentsTable = () => {
  const [page, setPage] = useState(1)
  const pageLimit = 10
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("All")
  const [selectedListing, setSelectedListing] = useState("ALL")
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null)
  const [approvePaymentTarget, setApprovePaymentTarget] = useState<PaymentWithRelations | null>(null)
  const [rejectPaymentTarget, setRejectPaymentTarget] = useState<PaymentWithRelations | null>(null)

  const debouncedSearch = useDebounce(searchQuery.trim(), 300)

  const { data, isLoading } = usePayments({
    page,
    pageLimit,
    search: debouncedSearch || undefined,
    status: selectedStatus as PaymentStatus | "All",
    listingId: selectedListing !== "ALL" ? selectedListing : undefined,
  })

  const { data: listingsData } = useListings({
    page: 1,
    pageLimit: 100,
  })

  const { mutate: approvePayment, isPending: isApproving } = useApprovePayment()
  const { mutate: rejectPayment, isPending: isRejecting } = useRejectPayment()

  const payments = data?.data ?? []
  const total = data?.total ?? 0
  
  const hasActiveFilter =
    Boolean(debouncedSearch) ||
    selectedStatus !== "All" ||
    selectedListing !== "ALL"

  const listingOptions = useMemo(() => {
    const list = listingsData?.data || []
    return [
      { value: "ALL", label: "All Listings" },
      ...list.map((item) => ({
        value: item.id,
        label: item.name,
      })),
    ]
  }, [listingsData])

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setPage(1)
  }

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status)
    setPage(1)
  }

  const handleListingChange = (val: string) => {
    setSelectedListing(val)
    setPage(1)
  }

  const handleApproveConfirm = () => {
    if (!approvePaymentTarget) return

    const targetId = approvePaymentTarget.id
    approvePayment(targetId, {
      onSuccess: () => {
        setApprovePaymentTarget(null)
        if (selectedPaymentId === targetId) {
          setSelectedPaymentId(null)
        }
      },
    })
  }

  const handleRejectConfirm = (reason: string) => {
    if (!rejectPaymentTarget) return

    const targetId = rejectPaymentTarget.id
    rejectPayment(
      { id: targetId, reason },
      {
        onSuccess: () => {
          setRejectPaymentTarget(null)
          if (selectedPaymentId === targetId) {
            setSelectedPaymentId(null)
          }
        },
      }
    )
  }

  const columns = useMemo<ColumnDef<PaymentWithRelations>[]>(
    () => [
      {
        id: "transaction_id",
        header: "UTR / Transaction ID",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="min-w-[150px] space-y-0.5">
              <span className="text-xs sm:text-sm font-bold font-mono text-foreground block">
                {item.transaction_id}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {item.payment_method}
              </span>
            </div>
          )
        },
      },
      {
        id: "owner",
        header: "Owner",
        cell: ({ row }) => {
          const item = row.original
          const ownerName = item.user?.name || "-"
          return (
            <div className="flex items-center gap-2.5 min-w-[180px]">
              <UserAvatar name={ownerName} src={item.user?.avatar_url || undefined} />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                  {ownerName}
                </p>
                {item.user?.email && (
                  <p className="text-[11px] text-muted-foreground truncate">
                    {item.user.email}
                  </p>
                )}
              </div>
            </div>
          )
        },
      },
      {
        id: "listing",
        header: "Listing",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="min-w-[160px] max-w-[220px] space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                {item.listing?.name || "Business Listing"}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {item.listing?.category?.name || "—"}
              </p>
            </div>
          )
        },
      },
      {
        id: "plan",
        header: "Plan & Type",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="min-w-[130px] space-y-1">
              <p className="text-xs font-bold text-foreground">
                {item.plan?.name || item.plan_tier}
              </p>
              <Badge
                variant="outline"
                className="text-[10px] font-semibold px-2 py-0 rounded-md"
              >
                {item.payment_type}
              </Badge>
            </div>
          )
        },
      },
      {
        id: "amount",
        header: "Amount",
        cell: ({ row }) => (
          <span className="text-xs sm:text-sm font-bold font-mono text-foreground whitespace-nowrap">
            ₹{Number(row.original.amount)}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status
          return (
            <Badge
              variant="secondary"
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap gap-1",
                status === PaymentStatus.PENDING &&
                  "bg-amber-500/10 text-amber-600 border border-amber-500/20",
                status === PaymentStatus.PAID &&
                  "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
                status === PaymentStatus.REJECTED &&
                  "bg-rose-500/10 text-rose-600 border border-rose-500/20"
              )}
            >
              {status === PaymentStatus.PENDING && <Clock className="size-3" />}
              {status === PaymentStatus.PAID && (
                <CheckCircle2 className="size-3" />
              )}
              {status === PaymentStatus.REJECTED && (
                <XCircle className="size-3" />
              )}
              <span>{status}</span>
            </Badge>
          )
        },
      },
      {
        id: "created_at",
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
          const item = row.original

          return (
            <div className="flex items-center justify-end gap-1">
              <PopoverMenu
                align="end"
                contentClass="w-44 p-1"
                trigger={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg hover:bg-muted cursor-pointer"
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
                      onClick={() => setSelectedPaymentId(item.id)}
                      className="w-full justify-start gap-2 h-8 px-2 text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="size-3.5 text-muted-foreground" />
                      <span>View Proof</span>
                    </Button>
                  </PopoverClose>

                  {item.status === PaymentStatus.PENDING && (
                    <>
                      <PopoverClose asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isApproving}
                          onClick={() => setApprovePaymentTarget(item)}
                          className="w-full justify-start gap-2 h-8 px-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 className="size-3.5" />
                          <span>Mark Paid</span>
                        </Button>
                      </PopoverClose>

                      <PopoverClose asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isRejecting}
                          onClick={() => setRejectPaymentTarget(item)}
                          className="w-full justify-start gap-2 h-8 px-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 cursor-pointer"
                        >
                          <XCircle className="size-3.5" />
                          <span>Reject</span>
                        </Button>
                      </PopoverClose>
                    </>
                  )}
                </div>
              </PopoverMenu>
            </div>
          )
        },
      },
    ],
    [isApproving, isRejecting]
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={payments}
        isLoading={isLoading}
        total={total}
        currentPage={page}
        pageLimit={pageLimit}
        onPageChange={setPage}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by UTR / Transaction ID, plan, or type..."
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
              <TabsList className="h-9 p-1 bg-muted/60 border border-border">
                {statusTabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="text-xs px-3 py-1 font-semibold cursor-pointer data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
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
            ? "No payments found matching your criteria."
            : "No payments found."
        }
      />

      <PaymentDetailsModal
        open={Boolean(selectedPaymentId)}
        onOpenChange={(open) => !open && setSelectedPaymentId(null)}
        paymentId={selectedPaymentId}
        isApproving={isApproving}
        isRejecting={isRejecting}
        onApprove={(payment) => {
          setSelectedPaymentId(null)
          setApprovePaymentTarget(payment)
        }}
        onReject={(payment) => {
          setSelectedPaymentId(null)
          setRejectPaymentTarget(payment)
        }}
      />

      {/* Approve Payment Confirmation Modal */}
      <AlertModal
        open={Boolean(approvePaymentTarget)}
        onOpenChange={(open) => !open && setApprovePaymentTarget(null)}
        title="Approve Payment"
        description={
          approvePaymentTarget
            ? `Are you sure you want to mark payment (UTR: ${approvePaymentTarget.transaction_id}) for "${approvePaymentTarget.listing?.name || "this listing"}" as Paid?`
            : ""
        }
        confirmLabel={isApproving ? "Marking as Paid..." : "Mark as Paid"}
        confirmVariant="success"
        isLoading={isApproving}
        onConfirm={handleApproveConfirm}
      />

      {/* Reject Payment Reason Modal */}
      <RejectPaymentModal
        open={Boolean(rejectPaymentTarget)}
        onOpenChange={(open) => !open && setRejectPaymentTarget(null)}
        payment={rejectPaymentTarget}
        isLoading={isRejecting}
        onConfirm={handleRejectConfirm}
      />
    </>
  )
}

export default PaymentsTable
