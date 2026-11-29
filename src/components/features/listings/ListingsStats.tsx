import { useListingStats } from "@/hooks/queries"
import {
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  type LucideIcon,
} from "lucide-react"

interface StatItem {
  label: string
  value: number
  subText: string
  icon: LucideIcon
  color: string
}

const ListingsStats = () => {
  const { data: statsData, isLoading } = useListingStats()

  const stats: StatItem[] = [
    {
      label: "Total Listings",
      value: statsData?.totalListings ?? 0,
      subText: "All registered businesses",
      icon: Building2,
      color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    },
    {
      label: "Approved",
      value: statsData?.approvedListings ?? 0,
      subText: "Live & verified listings",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Pending",
      value: statsData?.pendingListings ?? 0,
      subText: "Awaiting admin review",
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
    {
      label: "Rejected",
      value: statsData?.rejectedListings ?? 0,
      subText: "Declined listings",
      icon: XCircle,
      color: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.label}
            className="p-4 rounded-2xl border border-border bg-card shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {stat.label}
              </span>
              <div className={`p-2 rounded-xl ${stat.color}`}>
                <Icon className="size-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              {isLoading ? (
                <div className="h-8 w-12 bg-muted/60 animate-pulse rounded-md" />
              ) : (
                <span className="text-2xl font-bold text-foreground">
                  {stat.value}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {stat.subText}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export default ListingsStats
