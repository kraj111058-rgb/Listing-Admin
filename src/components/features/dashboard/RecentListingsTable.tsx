import DataTable, { type ColumnDef } from "@/components/common/DataTable"
import { Badge } from "@/components/ui/badge"
import { ListingApprovalStatus, ListingPlanTier } from "@/enums"
import { useListings } from "@/hooks/queries"
import type { ListingWithRelations } from "@/types"
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  MapPin,
  Star,
  XCircle,
} from "lucide-react"
import { useMemo } from "react"
import { Link } from "react-router-dom"

const RecentListingsTable = () => {
  const { data: listingsResponse, isLoading } = useListings({
    page: 1,
    pageLimit: 6,
  })

  const listings = useMemo(
    () => listingsResponse?.data ?? [],
    [listingsResponse?.data]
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
            <div className="flex items-center gap-3 py-1 min-w-[220px]">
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
                <Link
                  to={`/listings/${item.id}`}
                  className="text-xs sm:text-sm font-semibold text-foreground truncate block hover:text-primary transition-colors cursor-pointer"
                  title={item.name}
                >
                  {item.name}
                </Link>
                <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  {item.category?.name && (
                    <Badge
                      variant="info"
                      className="text-[11px] font-semibold py-0 px-1.5"
                    >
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

      // 3. Plan Column
      {
        id: "plan",
        header: "Plan",
        cell: ({ row }) => {
          const item = row.original
          const planName = item.plan?.name || item.plan_tier || "Free"

          if (
            item.plan_tier === ListingPlanTier.FEATURED_PRO ||
            planName.toLowerCase().includes("pro")  
          ) {
            return (
              <Badge
                variant="info"
                className="gap-1 text-[11px] font-semibold px-2 py-0.5 shadow-2xs"
              >
                <Crown className="size-2.5 text-primary" />
                {planName}
              </Badge>
            )
          }
          if (
            item.plan_tier === ListingPlanTier.FEATURED ||
            planName.toLowerCase().includes("featured")
          ) {
            return (
              <Badge
                variant="warning"
                className="gap-1 text-[11px] font-semibold px-2 py-0.5 shadow-2xs"
              >
                <Crown className="size-2.5 text-amber-600" />
                {planName}
              </Badge>
            )
          }
          return (
            <Badge
              variant="secondary"
              className="gap-1 text-[11px] font-semibold px-2 py-0.5 shadow-2xs"
            >
              {planName}
            </Badge>
          )
        },
      },

      // 4. Status Column
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.approval_status
          switch (status) {
            case ListingApprovalStatus.APPROVED:
              return (
                <Badge
                  variant="success"
                  className="rounded-full gap-1 text-xs font-semibold px-2.5 py-0.5"
                >
                  <CheckCircle2 className="size-3" />
                  Approved
                </Badge>
              )
            case ListingApprovalStatus.PENDING:
              return (
                <Badge
                  variant="warning"
                  className="rounded-full gap-1 text-xs font-semibold px-2.5 py-0.5"
                >
                  <Clock className="size-3" />
                  Pending
                </Badge>
              )
            case ListingApprovalStatus.REJECTED:
              return (
                <Badge
                  variant="danger"
                  className="rounded-full gap-1 text-xs font-semibold px-2.5 py-0.5"
                >
                  <XCircle className="size-3" />
                  Rejected
                </Badge>
              )
            default:
              return <Badge variant="secondary">{status}</Badge>
          }
        },
      },

      // 5. Actions Column
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original
          const lat = item.latitude
          const lng = item.longitude
          const mapUrl =
            lat && lng
              ? `https://www.google.com/maps?q=${lat},${lng}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${item.address || ""}, ${item.city?.name || ""}`
                )}`

          return (
            <div className="flex items-center justify-end gap-1.5">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in Google Maps"
                className="size-8 rounded-lg border border-border bg-card hover:bg-primary/10 hover:border-primary/40 text-muted-foreground hover:text-primary flex items-center justify-center transition-all shadow-2xs cursor-pointer group/map"
              >
                <MapPin className="size-3.5 group-hover/map:scale-110 transition-transform" />
              </a>
              <Link
                to={`/listings/${item.id}`}
                title="View Listing Details"
                className="size-8 rounded-lg border border-border bg-card hover:bg-primary/10 hover:border-primary/40 text-muted-foreground hover:text-primary flex items-center justify-center transition-all shadow-2xs cursor-pointer group/eye"
              >
                <Eye className="size-3.5 group-hover/eye:scale-110 transition-transform" />
              </Link>
            </div>
          )
        },
      },
    ],
    []
  )

  return (
    <DataTable
      columns={columns}
      data={listings}
      isLoading={isLoading}
      title="Recent Listings"
      description="Latest businesses registered on your portal"
      toolbarActions={
        <Link
          to="/listings"
          className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          View All <ArrowUpRight className="size-3" />
        </Link>
      }
      showPagination={false}
      emptyMessage="No recent listings found."
    />
  )
}

export default RecentListingsTable
