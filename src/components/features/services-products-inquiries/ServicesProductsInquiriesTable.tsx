import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ServiceProductInquiryStatus } from "@/enums"
import { cn, formatDate } from "@/lib/utils"
import type { ServiceProductInquiryWithRelations } from "@/types"
import {
  CheckCircle2,
  Clock,
  Eye,
  XCircle,
} from "lucide-react"
import { useMemo, useState } from "react"
import ServiceProductInquiryDetailsModal from "./ServiceProductInquiryDetailsModal"

interface ServicesProductsInquiriesTableProps {
  inquiries: ServiceProductInquiryWithRelations[]
  isLoading?: boolean
  total?: number
  currentPage?: number
  pageLimit?: number
  hasActiveFilter?: boolean
  onPageChange?: (page: number) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  selectedStatus: string
  onStatusChange: (status: string) => void
}

const statusTabs = [
  { label: "All", value: "All" },
  { label: "Pending", value: ServiceProductInquiryStatus.PENDING },
  { label: "Resolved", value: ServiceProductInquiryStatus.RESOLVED },
  { label: "Rejected", value: ServiceProductInquiryStatus.REJECTED },
]

const ServicesProductsInquiriesTable = ({
  inquiries,
  isLoading = false,
  total,
  currentPage = 1,
  pageLimit = 10,
  hasActiveFilter = false,
  onPageChange,
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
}: ServicesProductsInquiriesTableProps) => {
  const [selectedInquiry, setSelectedInquiry] =
    useState<ServiceProductInquiryWithRelations | null>(null)

  const columns = useMemo<ColumnDef<ServiceProductInquiryWithRelations>[]>(
    () => [
      {
        id: "customer",
        header: "Customer",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-3 py-1 min-w-[210px]">
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-foreground truncate">
                  {item.full_name}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate">
                  {item.email}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate flex items-center gap-1">
                  <span>{item.phone}</span>
                </div>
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
          return (
            <div className="min-w-[130px]">
              <span className="text-xs sm:text-sm font-semibold text-foreground truncate block">
                {item.owner?.name || item.owner?.email || "Listing Owner"}
              </span>
            </div>
          )
        },
      },
      {
        id: "targetListing",
        header: "Target Listing",
        cell: ({ row }) => {
          const item = row.original
          const meta = [item.listing?.category?.name, item.listing?.city?.name]
            .filter(Boolean)
            .join(" • ")
          return (
            <div className="min-w-[170px] space-y-0.5">
              <div className="text-xs sm:text-sm font-semibold text-foreground truncate">
                {item.listing?.name || "Business Listing"}
              </div>
              {meta && (
                <div className="text-xs text-muted-foreground truncate">
                  {meta}
                </div>
              )}
            </div>
          )
        },
      },
      {
        id: "service",
        header: "Service Requested",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="min-w-[170px] max-w-[230px]">
              <span className="text-xs sm:text-sm font-semibold text-foreground truncate block">
                {item.service_item?.name || item.service}
              </span>
            </div>
          )
        },
      },
      {
        id: "preferredContact",
        header: "Preferred Contact",
        cell: ({ row }) => {
          const item = row.original
          return (
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold rounded-lg px-2.5 py-0.5 whitespace-nowrap",
                item.preferred_contact === "WhatsApp"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300"
                  : "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-300"
              )}
            >
              {item.preferred_contact}
            </Badge>
          )
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original
          return (
            <Badge
              variant="secondary"
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap gap-1",
                item.status === "Pending" &&
                  "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
                item.status === "Resolved" &&
                  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
                item.status === "Rejected" &&
                  "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
              )}
            >
              {item.status === "Resolved" && <CheckCircle2 className="size-3" />}
              {item.status === "Pending" && <Clock className="size-3" />}
              {item.status === "Rejected" && <XCircle className="size-3" />}
              <span>{item.status}</span>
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
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center justify-end">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setSelectedInquiry(item)}
                className="size-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer transition-colors"
                title="View Full Details"
              >
                <Eye className="size-4" />
              </Button>
            </div>
          )
        },
      },
    ],
    []
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={inquiries}
        isLoading={isLoading}
        total={total}
        currentPage={currentPage}
        pageLimit={pageLimit}
        onPageChange={onPageChange}
        searchValue={searchQuery}
        onSearchChange={onSearchChange}
        searchPlaceholder="Search by customer, service, listing, or phone..."
        toolbarActions={
          <Tabs
            value={selectedStatus}
            onValueChange={onStatusChange}
            className="w-auto"
          >
            <TabsList className="h-9 p-1 bg-muted/60 border border-border">
              {statusTabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="text-xs px-3 py-1 font-semibold gap-1.5 cursor-pointer data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
        emptyMessage={
          hasActiveFilter
            ? "No inquiries found matching your criteria."
            : "No inquiries found."
        }
      />

      {/* View Details Modal (Read-Only) */}
      <ServiceProductInquiryDetailsModal
        open={Boolean(selectedInquiry)}
        onOpenChange={(open) => !open && setSelectedInquiry(null)}
        inquiry={selectedInquiry}
      />
    </>
  )
}

export default ServicesProductsInquiriesTable
