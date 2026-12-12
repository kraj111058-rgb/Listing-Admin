import { Modal } from "@/components/common/modal"
import { Loader, UserAvatar } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PaymentStatus } from "@/enums"
import type { PaymentWithRelations } from "@/types"
import { usePaymentDetails } from "@/hooks/queries"
import { cn, formatDate } from "@/lib/utils"
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Mail,
  Phone,
  QrCode,
  Store,
  User,
  XCircle,
} from "lucide-react"

interface PaymentDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  paymentId: string | null
  isApproving?: boolean
  isRejecting?: boolean
  onApprove?: (payment: PaymentWithRelations) => void
  onReject?: (payment: PaymentWithRelations) => void
}

const PaymentDetailsModal = ({
  open,
  onOpenChange,
  paymentId,
  isApproving = false,
  isRejecting = false,
  onApprove,
  onReject,
}: PaymentDetailsModalProps) => {
  const { data: payment, isLoading } = usePaymentDetails(
    open && paymentId ? paymentId : undefined
  )

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Payment Verification Details"
      description={
        payment
          ? `UTR: ${payment.transaction_id} • Submitted on ${formatDate(
              payment.created_at
            )}`
          : "Inspect UPI transaction details and payment proof"
      }
      headerIcon={<QrCode className="size-4 text-primary" />}
      maxWidth="sm:max-w-2xl"
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto px-5 cursor-pointer font-semibold"
          >
            Close
          </Button>

          {payment?.status === PaymentStatus.PENDING && (
            <div className="flex items-center gap-2">
              {onReject && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isApproving || isRejecting}
                  onClick={() => onReject(payment)}
                  className="flex-1 sm:flex-none px-4 font-semibold cursor-pointer gap-1.5"
                >
                  {isRejecting ? (
                    <Loader inline size="sm" />
                  ) : (
                    <XCircle className="size-3.5" />
                  )}
                  <span>{isRejecting ? "Rejecting..." : "Reject"}</span>
                </Button>
              )}
              {onApprove && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isApproving || isRejecting}
                  onClick={() => onApprove(payment)}
                  className="flex-1 sm:flex-none px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer gap-1.5"
                >
                  {isApproving ? (
                    <Loader inline size="sm" />
                  ) : (
                    <CheckCircle2 className="size-3.5" />
                  )}
                  <span>{isApproving ? "Verifying..." : "Verify & Mark Paid"}</span>
                </Button>
              )}
            </div>
          )}
        </div>
      }
    >
      {isLoading || !payment ? ( 
        <div className="py-2">
          <Loader text="Loading payment details..." size="md" />
        </div>
      ) : (
        <div className="space-y-4 py-1">
          {/* Transaction Summary Card */}
          <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  UTR / Transaction ID
                </span>
                <p className="text-sm sm:text-base font-extrabold font-mono text-foreground select-all">
                  {payment.transaction_id}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    "gap-1 font-semibold text-xs px-2.5 py-0.5 rounded-full",
                    payment.status === PaymentStatus.PENDING &&
                      "bg-amber-500/10 text-amber-600 border border-amber-500/20",
                    payment.status === PaymentStatus.PAID &&
                      "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
                    payment.status === PaymentStatus.REJECTED &&
                      "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                  )}
                >
                  {payment.status === PaymentStatus.PENDING && (
                    <Clock className="size-3" />
                  )}
                  {payment.status === PaymentStatus.PAID && (
                    <CheckCircle2 className="size-3" />
                  )}
                  {payment.status === PaymentStatus.REJECTED && (
                    <XCircle className="size-3" />
                  )}
                  <span>{payment.status}</span>
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] text-muted-foreground block">
                  Amount (No GST)
                </span>
                <span className="text-sm font-extrabold text-primary font-mono">
                  ₹{Number(payment.amount)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] text-muted-foreground block">
                  Plan Tier
                </span>
                <span className="font-bold text-foreground">
                  {payment.plan?.name || payment.plan_tier}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] text-muted-foreground block">
                  Payment Type
                </span>
                <span className="font-bold text-foreground">
                  {payment.payment_type}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] text-muted-foreground block">
                  Method
                </span>
                <span className="font-bold text-foreground">
                  {payment.payment_method}
                </span>
              </div>
            </div>

            {payment.status === PaymentStatus.REJECTED &&
              payment.rejection_reason && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                  <AlertCircle className="size-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Reason:</span>
                    <p>{payment.rejection_reason}</p>
                  </div>
                </div>
              )}
          </div>

          {/* Owner & Target Listing Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <User className="size-3.5 text-primary" />
                <span>Business Owner</span>
              </div>
              <div className="flex items-center gap-2.5">
                <UserAvatar
                  name={payment.user?.name || payment.user?.email || "Owner"}
                  src={payment.user?.avatar_url}
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">
                    {payment.user?.name || "Business Owner"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                    <Mail className="size-3" />
                    <span>{payment.user?.email}</span>
                  </p>
                  {payment.user?.phone && (
                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                      <Phone className="size-3" />
                      <span>{payment.user.phone}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Store className="size-3.5 text-primary" />
                <span>Target Listing</span>
              </div>
              <p className="text-sm font-bold text-foreground truncate">
                {payment.listing?.name || "Business Listing"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {[
                  payment.listing?.category?.name,
                  payment.listing?.city?.name,
                ]
                  .filter(Boolean)
                  .join(" • ") || "—"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Listing Approval:{" "}
                <strong className="text-foreground">
                  {payment.listing?.approval_status || "Pending"}
                </strong>
              </p>
            </div>
          </div>

          {/* Payment Screenshot Proof */}
          <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <ImageIcon className="size-3.5 text-primary" />
                <span>Payment Screenshot</span>
              </div>
              {payment.payment_screenshot && (
                <a
                  href={payment.payment_screenshot}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                >
                  <span>Open Full Image</span>
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>

            {payment.payment_screenshot ? (
              <div className="rounded-xl border border-border overflow-hidden bg-muted/30 max-h-72 flex items-center justify-center">
                <img
                  src={payment.payment_screenshot}
                  alt={`Payment proof for UTR ${payment.transaction_id}`}
                  className="max-h-72 w-auto object-contain"
                />
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic py-2">
                No payment screenshot uploaded. Verify using UTR{" "}
                <span className="font-mono font-semibold not-italic text-foreground">
                  {payment.transaction_id}
                </span>
                .
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

export default PaymentDetailsModal
