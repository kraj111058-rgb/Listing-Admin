import { PageHeader } from "@/components/common/PageHeader"
import PaymentStats from "@/components/features/payments/PaymentStats"
import PaymentsTable from "@/components/features/payments/PaymentsTable"

const Payments = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Verify custom UPI payments (UTR & screenshots), monitor revenue, and approve or reject plan transactions."
      />

      <PaymentStats />

      <PaymentsTable />
    </div>
  )
}

export default Payments
