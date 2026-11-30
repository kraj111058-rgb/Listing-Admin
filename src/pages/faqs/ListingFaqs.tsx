import { PageHeader } from "@/components/common/PageHeader"
import FaqStatsCards from "@/components/features/faqs/FaqStatsCards"
import ListingFaqsTable from "@/components/features/faqs/ListingFaqsTable"

const ListingFaqs = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Custom FAQs"
        description="Review, approve, and manage custom frequently asked questions submitted by business owners for their listings."
      />

      {/* Stats Overview */}
      <FaqStatsCards />

      {/* FAQs Data Table & Actions */}
      <ListingFaqsTable />
    </div>
  )
}

export default ListingFaqs
