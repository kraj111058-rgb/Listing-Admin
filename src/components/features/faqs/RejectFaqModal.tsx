import { Modal } from "@/components/common/modal"
import { TextareaWithLabel } from "@/components/common/TextareaWithLabel"
import { Button } from "@/components/ui/button"
import type { ListingFaqWithRelations } from "@/types"
import {
  rejectFaqSchema,
  type RejectFaqFormValues,
} from "@/schemas/faq.schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ShieldAlert, XCircle } from "lucide-react"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"

interface RejectFaqModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  faq: ListingFaqWithRelations | null
  isLoading?: boolean
  onConfirm: (reason: string) => void
}

export const RejectFaqModal = ({
  open,
  onOpenChange,
  faq,
  isLoading = false,
  onConfirm,
}: RejectFaqModalProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectFaqFormValues>({
    resolver: zodResolver(rejectFaqSchema),
    defaultValues: {
      rejectionReason: "",
    },
  })

  useEffect(() => {
    if (open) {
      reset({ rejectionReason: "" })
    }
  }, [open, reset])

  const onSubmit = (data: RejectFaqFormValues) => {
    onConfirm(data.rejectionReason)
  }

  const handleClose = () => {
    reset()
    onOpenChange(false)
  }

  const listingTitle = faq?.listing?.name || "this listing"

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      onClose={handleClose}
      title="Reject Listing FAQ"
      description={`Please provide a reason for rejecting this FAQ for "${listingTitle}".`}
      headerIcon={<XCircle className="size-4.5 text-destructive" />}
      maxWidth="sm:max-w-xl"
      asForm
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isLoading}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            size="sm"
            disabled={isLoading}
            className="cursor-pointer font-semibold shadow-xs"
          >
            <ShieldAlert className="size-4 mr-1.5" />
            {isLoading ? "Rejecting..." : "Confirm Rejection"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 py-1">
        {/* Short Question Preview */}
        {faq && (
          <div className="p-3.5 rounded-xl border border-border bg-muted/30 space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
              Question Under Review
            </span>
            <p className="text-xs sm:text-sm font-semibold text-foreground line-clamp-2">
              "{faq.question}"
            </p>
          </div>
        )}

        <Controller
          name="rejectionReason"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              label="Rejection Reason"
              placeholder="e.g. Inappropriate content, misleading claim, or duplicates existing info..."
              rows={4}
              error={errors.rejectionReason?.message}
              value={field.value}
              onChange={field.onChange}
              className="resize-none text-xs sm:text-sm"
              required
            />
          )}
        />
        <p className="text-[11px] text-muted-foreground">
          This note will be visible to the business owner so they can revise and
          resubmit.
        </p>
      </div>
    </Modal>
  )
}

export default RejectFaqModal
