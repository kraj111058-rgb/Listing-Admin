import { CategoryStatus } from "@/enums"
import { useCategories } from "@/hooks/queries"
import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router-dom"

const TopCategoryCard = () => {
  const { data: categoriesResponse, isLoading } = useCategories({
    page: 1,
    pageLimit: 5,
    status: CategoryStatus.ACTIVE,
  })

  const categories = categoriesResponse?.data ?? []

  return (
    <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-foreground">
          Top Categories
        </h3>
        <Link
          to="/categories"
          className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          View All <ArrowUpRight className="size-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 rounded bg-muted/60 animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            No categories found.
          </p>
        ) : (
          categories.map((cat) => {
            const count = cat.listings?.[0]?.count ?? 0
            return (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{cat.name}</span>
                  <span className="text-muted-foreground">
                    {cat.listings !== undefined
                      ? `${count} ${count === 1 ? "listing" : "listings"}`
                      : "Active"}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(20, (count || 1) * 10)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default TopCategoryCard
