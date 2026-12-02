import { PageHeader } from "@/components/common/PageHeader"
import ServicesProductsTable from "@/components/features/services-products/ServicesProductsTable"

const ServicesProducts = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Services & Products"
        description="Browse, monitor, and manage services and products added by owners of approved business listings."
      />

      <ServicesProductsTable />
    </div>
  )
}

export default ServicesProducts
