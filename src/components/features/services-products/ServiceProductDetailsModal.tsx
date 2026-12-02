import { Modal } from "@/components/common/modal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ListingStatus } from "@/enums"
import { formatDate } from "@/lib/utils"
import type { ListingServiceProductWithRelations } from "@/types"
import {
  CheckCircle2,
  MapPin,
  Package,
  Sparkles,
  Store,
  Tag,
  User,
  XCircle,
} from "lucide-react"

interface ServiceProductDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: ListingServiceProductWithRelations | null
}

function formatPriceLabel(price?: number | null) {
  if (price === undefined || price === null) {
    return {
      text: "Quote on Request",
      subText: "(Custom Pricing)",
      isMuted: true,
    }
  }
  if (Number(price) === 0) {
    return {
      text: "Free",
      subText: "(Complimentary)",
      isMuted: false,
    }
  }
  return {
    text: `₹${Number(price).toLocaleString("en-IN")}`,
    subText: "(Estimated / Listing Price)",
    isMuted: false,
  }
}

const ServiceProductDetailsModal = ({
  open,
  onOpenChange,
  item,
}: ServiceProductDetailsModalProps) => {
  if (!item) return null

  const listingName = item.listing?.name || "Business Listing"
  const listingCategory = item.listing?.category?.name || "Category"
  const city = item.listing?.city?.name || ""
  const ownerName =
    item.user?.name || item.listing?.user?.name || "Business Owner"
  const ownerEmail = item.user?.email || item.listing?.user?.email || ""
  const isActive = item.status === ListingStatus.ACTIVE
  const priceDisplay = formatPriceLabel(item.price)

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      onClose={() => onOpenChange(false)}
      title="Service & Product Details"
      description={`Added on ${formatDate(item.created_at)} under ${listingName}`}
      headerIcon={<Package className="size-4 text-primary" />}
      maxWidth="sm:max-w-2xl"
      footer={
        <div className="flex items-center justify-end w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto px-6 cursor-pointer font-semibold"
          >
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4 py-1">
        {/* 1. SERVICE / PRODUCT INFORMATION CARD */}
        <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                <Package className="size-3.5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Service / Product Details
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={isActive ? "success" : "danger"}
                className="rounded-full"
              >
                {isActive ? (
                  <CheckCircle2 className="size-3" />
                ) : (
                  <XCircle className="size-3" />
                )}
                {item.status}
              </Badge>

              <Badge
                variant="outline"
                className="text-[11px] font-semibold px-2.5 py-0.5"
              >
                <Tag className="size-3 mr-1" />
                {item.category}
              </Badge>

              {item.popular && (
                <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[11px] font-semibold px-2.5 py-0.5 gap-1 shadow-2xs">
                  <Sparkles className="size-3" />
                  Popular
                </Badge>
              )}
            </div>
          </div>

          {/* Image & Title & Price Row */}
          <div className="flex flex-col sm:flex-row gap-3.5 sm:items-center">
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                className="w-full sm:w-28 h-28 rounded-xl object-cover border border-border shrink-0"
              />
            ) : (
              <div className="w-full sm:w-28 h-28 rounded-xl bg-muted/60 border border-border flex items-center justify-center text-muted-foreground shrink-0">
                <Package className="size-8" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1.5">
              <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                {item.name}
              </h3>

              <div className="flex flex-wrap items-baseline gap-1.5 text-primary">
                <span
                  className={
                    priceDisplay.isMuted
                      ? "text-base sm:text-lg font-bold text-muted-foreground italic"
                      : "text-xl sm:text-2xl font-extrabold tracking-tight"
                  }
                >
                  {priceDisplay.text}
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  {priceDisplay.subText}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5 pt-1 border-t border-border/60">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
              Description &amp; Specifications
            </span>
            <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed bg-muted/30 p-3 rounded-xl border border-border/70 whitespace-pre-wrap">
              {item.description}
            </p>
          </div>
        </div>

        {/* 2. ASSOCIATED BUSINESS LISTING CARD */}
        <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-3">
          <div className="flex items-center gap-2 border-b border-border/60 pb-2.5">
            <div className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center">
              <Store className="size-3.5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Associated Business Listing
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider block">
                  Listing Name
                </span>
                <Badge
                  variant="outline"
                  className="text-[10px] font-medium px-1.5 py-0 bg-background/50"
                >
                  {listingCategory}
                </Badge>
              </div>
              <span className="text-xs sm:text-sm font-bold text-foreground block truncate">
                {listingName}
              </span>
              {city && (
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{city}</span>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1 min-w-0">
              <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider block">
                Business Owner
              </span>
              <span className="text-xs sm:text-sm font-bold text-foreground block truncate">
                {ownerName}
              </span>
              {ownerEmail && (
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <User className="size-3 shrink-0" />
                  <span className="truncate">{ownerEmail}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default ServiceProductDetailsModal
