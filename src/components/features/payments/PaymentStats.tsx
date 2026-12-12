import { usePaymentStats } from "@/hooks/queries"
import {
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  XCircle,
  type LucideIcon,
} from "lucide-react"

interface StatItem {
  label: string
  value: string | number
  subText: string
  icon: LucideIcon
  color: string
}

const PaymentStats = () => {
  const { data: statsData, isLoading } = usePaymentStats()

  const stats: StatItem[] = [
    {
      label: "Total Revenue",
      value: `₹${Number(statsData?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      subText: `${statsData?.paidCount ?? 0} verified payments`,
      icon: IndianRupee,
      color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    },
    {
      label: "Total Payments",
      value: statsData?.totalPayments ?? 0,
      subText: "All submitted records",
      icon: CreditCard,
      color: "text-sky-600 dark:text-sky-400 bg-sky-500/10",
    },
    {
      label: "Pending Verification",
      value: statsData?.pendingCount ?? 0,
      subText: "Awaiting UTR check",
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
    {
      label: "Paid & Verified",
      value: statsData?.paidCount ?? 0,
      subText: "Approved transactions",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Rejected",
      value: statsData?.rejectedCount ?? 0,
      subText: "Invalid or mismatched UTR",
      icon: XCircle,
      color: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4">
      {stats.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.label}
            className="bg-card border border-border rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 shadow-2xs"
          >
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold text-muted-foreground">
                {item.label}
              </p>
              <div className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                {isLoading ? (
                  <div className="h-7 w-20 bg-muted animate-pulse rounded" />
                ) : (
                  item.value
                )}
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                {item.subText}
              </p>
            </div>
            <div
              className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
            >
              <Icon className="size-5" />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default PaymentStats
