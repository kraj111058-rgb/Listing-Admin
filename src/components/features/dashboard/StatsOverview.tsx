import { useListingStats, useUserStats } from "@/hooks/queries"
import {
  Building2,
  Clock,
  MessageSquare,
  Users,
  type LucideIcon,
} from "lucide-react"

interface StatItem {
  label: string
  val: string | number
  icon: LucideIcon
  color: string
}

const StatsOverview = () => {
  const { data: listingStats, isLoading: isListingsLoading } = useListingStats()
  const { data: userStats, isLoading: isUsersLoading } = useUserStats()

  const isLoading = isListingsLoading || isUsersLoading

  const stats: StatItem[] = [
    {
      label: "Total Listings",
      val: (listingStats?.totalListings ?? 0).toLocaleString(),
      icon: Building2,
      color: "text-indigo-600 bg-indigo-500/10",
    },
    {
      label: "Total Users",
      val: (userStats?.totalUsers ?? 0).toLocaleString(),
      icon: Users,
      color: "text-blue-600 bg-blue-500/10",
    },
    {
      label: "Total Inquiries",
      val: "0",
      icon: MessageSquare,
      color: "text-emerald-600 bg-emerald-500/10",
    },
    {
      label: "Pending Approvals",
      val: (listingStats?.pendingListings ?? 0).toLocaleString(),
      icon: Clock,
      color: "text-amber-600 bg-amber-500/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.label}
            className="p-5 rounded-2xl border border-border bg-card shadow-xs hover:border-border/80 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {stat.label}
              </span>
              <div className={`p-2 rounded-xl ${stat.color}`}>
                <Icon className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              {isLoading && stat.label !== "Total Inquiries" ? (
                <div className="h-8 w-16 bg-muted/60 animate-pulse rounded-md" />
              ) : (
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {stat.val}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default StatsOverview
