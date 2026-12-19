import { useSeoStats } from "@/hooks/queries"
import { CheckCircle2, FileText, Globe, type LucideIcon } from "lucide-react"

interface StatItem {
  label: string
  value: string | number
  subText: string
  icon: LucideIcon
  color: string
}

const SeoStats = () => {
  const { data: statsData, isLoading } = useSeoStats()

  const totalPages = statsData?.totalPages ?? 0
  const configuredPages = statsData?.configuredPages ?? 0
  const avgTitleLength = statsData?.avgTitleLength ?? 0

  const stats: StatItem[] = [
    {
      label: "Static Public Pages",
      value: totalPages,
      subText: "Configured static website routes",
      icon: Globe,
      color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    },
    {
      label: "SEO Configured",
      value: `${configuredPages} / ${totalPages}`,
      subText:
        totalPages === 0
          ? "Add static pages to manage SEO"
          : configuredPages === totalPages
            ? "Title, description & keywords ready"
            : `${totalPages - configuredPages} page(s) missing fields`,
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Avg Title Length",
      value: `${avgTitleLength} chars`,
      subText: "Recommended Google range: 50–60 chars",
      icon: FileText,
      color: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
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
                <div className="h-8 w-16 bg-muted/60 animate-pulse rounded-md" />
              ) : (
                <span className="text-2xl font-bold text-foreground">
                  {stat.value}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{stat.subText}</p>
          </div>
        )
      })}
    </div>
  )
}

export default SeoStats
