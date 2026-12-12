import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ShieldAlert, XCircle } from "lucide-react"
import { Modal } from "@/components/common/modal"
import { TextareaWithLabel } from "@/components/common/TextareaWithLabel"
import { Button } from "@/components/ui/button"
import {
  rejectListingSchema,
  type RejectListingFormValues,
} from "@/schemas/listing.schema"
import type { PaymentWithRelations } from "@/types"

interface RejectPaymentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment: PaymentWithRelations | null
  onConfirm: (reason: string) => void
  isLoading?: boolean
}

const RejectPaymentModal = ({
  open,
  onOpenChange,
  payment,
  onConfirm,
  isLoading = false,
}: RejectPaymentModalProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<RejectListingFormValues>({
    resolver: zodResolver(rejectListingSchema),
    defaultValues: {
      rejectionReason: "",
    },
  })

  useEffect(() => {
    if (open) {
      reset({ rejectionReason: "" })
    }
  }, [open, reset])

  const handleFormSubmit = (data: RejectListingFormValues) => {
    onConfirm(data.rejectionReason.trim())
    reset()
    onOpenChange(false)
  }

  const handleClose = () => {
    if (isLoading) return;
    reset()
    onOpenChange(false)
  }

  return (
    <Modal
      open={open}
      onOpenChange={(val) => {
        if (!isLoading) onOpenChange(val)
      }}
      onClose={handleClose}
      title="Reject Payment"
      description={
        payment
          ? `Provide a reason for rejecting UTR ${payment.transaction_id} (${payment.listing?.name || "Listing"}).`
          : "Provide a clear reason for rejecting this payment."
      }
      headerIcon={<ShieldAlert className="size-4 text-destructive" />}
      maxWidth="sm:max-w-xl"
      asForm
      onSubmit={handleSubmit(handleFormSubmit)}
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || isSubmitting}
            onClick={handleClose}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            size="sm"
            disabled={isLoading || isSubmitting}
            className="cursor-pointer gap-1.5"
          >
            <XCircle className="size-3.5" />
            <span>{isLoading ? "Rejecting..." : "Reject Payment"}</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Controller
          name="rejectionReason"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TextareaWithLabel
              id="payment-rejection-reason"
              label="Rejection Reason"
              placeholder="e.g. UTR number not found in bank statement, amount mismatch, or invalid screenshot..."
              rows={4}
              {...field}
              disabled={isLoading}
              error={error?.message}
            />
          )}
        />
      </div>
    </Modal>
  )
}

export default RejectPaymentModal
