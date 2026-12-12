import {
  useBannerAdInquiryStats,
  useContactInquiryStats,
  useListingStats,
  useServiceProductInquiryStats,
  useUserStats,
} from "@/hooks/queries"
import {
  Building2,
  Clock,
  Megaphone,
  MessageSquare,
  ShoppingBag,
  Users,
  type LucideIcon,
} from "lucide-react"

interface StatItem {
  label: string
  val: string | number
  icon: LucideIcon
  color: string
  isLoading?: boolean
}

const StatsOverview = () => {
  const { data: listingStats, isLoading: isListingsLoading } = useListingStats()
  const { data: userStats, isLoading: isUsersLoading } = useUserStats()
  const { data: contactStats, isLoading: isContactLoading } = useContactInquiryStats()
  const { data: bannerAdsData, isLoading: isBannerLoading } = useBannerAdInquiryStats()
  const { data: serviceProductData, isLoading: isServiceInqLoading } = useServiceProductInquiryStats()

  const stats: StatItem[] = [
    {
      label: "Total Listings",
      val: (listingStats?.totalListings ?? 0).toLocaleString(),
      icon: Building2,
      color: "text-indigo-600 bg-indigo-500/10",
      isLoading: isListingsLoading,
    },
    {
      label: "Total Users",
      val: (userStats?.totalUsers ?? 0).toLocaleString(),
      icon: Users,
      color: "text-blue-600 bg-blue-500/10",
      isLoading: isUsersLoading,
    },
    {
      label: "Pending Approvals",
      val: (listingStats?.pendingListings ?? 0).toLocaleString(),
      icon: Clock,
      color: "text-amber-600 bg-amber-500/10",
      isLoading: isListingsLoading,
    },
    {
      label: "Contact Inquiries",
      val: (contactStats?.total ?? 0).toLocaleString(),
      icon: MessageSquare,
      color: "text-emerald-600 bg-emerald-500/10",
      isLoading: isContactLoading,
    },
    {
      label: "Banner Ad Inquiries",
      val: (bannerAdsData?.total ?? 0).toLocaleString(),
      icon: Megaphone,
      color: "text-purple-600 bg-purple-500/10",
      isLoading: isBannerLoading,
    },
    {
      label: "Service Inquiries",
      val: (serviceProductData?.total ?? 0).toLocaleString(),
      icon: ShoppingBag,
      color: "text-sky-600 bg-sky-500/10",
      isLoading: isServiceInqLoading,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
              {stat.isLoading ? (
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
