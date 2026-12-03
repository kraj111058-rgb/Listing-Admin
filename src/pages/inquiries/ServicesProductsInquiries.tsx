import { PageHeader } from "@/components/common/PageHeader"
import ServicesProductsInquiriesTable from "@/components/features/services-products-inquiries/ServicesProductsInquiriesTable"
import { ServiceProductInquiryStatus } from "@/enums"
import { useServiceProductInquiries } from "@/hooks/queries"
import { useDebounce } from "@/hooks/useDebounce"
import { useState } from "react"

const ServicesProductsInquiries = () => {
  const [page, setPage] = useState(1)
  const pageLimit = 10
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("All")

  const debouncedSearch = useDebounce(searchQuery.trim(), 400)

  const { data, isLoading } = useServiceProductInquiries({
    page,
    pageLimit,
    search: debouncedSearch || undefined,
    status: selectedStatus as ServiceProductInquiryStatus | "All",
  })

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setPage(1)
  }

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services & Products Inquiries"
        description="Monitor customer inquiries and quote requests sent for listed services and products across all businesses."
      />

      <ServicesProductsInquiriesTable
        inquiries={data?.data ?? []}
        isLoading={isLoading}
        total={data?.total ?? 0}
        currentPage={page}
        pageLimit={pageLimit}
        hasActiveFilter={Boolean(debouncedSearch) || selectedStatus !== "All"}
        onPageChange={setPage}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        selectedStatus={selectedStatus}
        onStatusChange={handleStatusChange}
      />
    </div>
  )
}

export default ServicesProductsInquiries
