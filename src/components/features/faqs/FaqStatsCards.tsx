import { useListingFaqStats } from "@/hooks/queries"
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  type LucideIcon,
  XCircle,
} from "lucide-react"

interface StatItem {
  label: string
  value: number
  subText: string
  icon: LucideIcon
  color: string
}

export const FaqStatsCards = () => {
  const { data: statsData, isLoading } = useListingFaqStats()

  const stats: StatItem[] = [
    {
      label: "Total Custom FAQs",
      value: statsData?.totalFaqs ?? 0,
      subText: "Submitted across all listings",
      icon: HelpCircle,
      color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    },
    {
      label: "Pending",
      value: statsData?.pendingFaqs ?? 0,
      subText: "Awaiting admin review",
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
    {
      label: "Approved",
      value: statsData?.approvedFaqs ?? 0,
      subText: "Active on live listing pages",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Rejected",
      value: statsData?.rejectedFaqs ?? 0,
      subText: "Declined with feedback",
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
              <div
                className={`size-8 rounded-xl flex items-center justify-center ${stat.color}`}
              >
                <Icon className="size-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              {isLoading ? (
                <div className="h-8 w-14 bg-muted/60 animate-pulse rounded-md" />
              ) : (
                <span className="text-2xl font-bold text-foreground">
                  {stat.value}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{stat.subText}</p>
          </div>
        )
      })}
    </div>
  )
}

export default FaqStatsCards
