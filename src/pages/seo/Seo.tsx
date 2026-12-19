import { PageHeader } from "@/components/common/PageHeader"
import SeoModal from "@/components/features/seo/SeoModal"
import SeoPagesTable from "@/components/features/seo/SeoPagesTable"
import SeoStats from "@/components/features/seo/SeoStats"
import { Button } from "@/components/ui/button"
import type { SeoPageData } from "@/types"
import { Plus } from "lucide-react"
import { useState } from "react"

const Seo = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSeoPage, setEditingSeoPage] = useState<SeoPageData | null>(null)

  const handleOpenAddModal = () => {
    setEditingSeoPage(null)
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (seoPage: SeoPageData) => {
    setEditingSeoPage(seoPage)
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="SEO Management"
        description="Configure meta titles, descriptions, and keywords for static public website pages."
      >
        <Button
          size="sm"
          onClick={handleOpenAddModal}
          className="h-9 gap-1.5 px-3.5 text-xs font-semibold shadow-xs cursor-pointer"
        >
          <Plus className="size-4" />
          Add Page SEO
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <SeoStats />

      {/* Searchable SEO Pages Table */}
      <SeoPagesTable onEditSeo={handleOpenEditModal} />

      {/* Add / Edit SEO Modal */}
      <SeoModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        seoPage={editingSeoPage}
      />
    </div>
  )
}

export default Seo
