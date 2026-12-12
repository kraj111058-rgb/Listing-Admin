export const PaymentStatus= {
  PENDING : "Pending",
  PAID : "Paid",
  REJECTED : "Rejected",
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus]

export const ListingPaymentStatus= {
  UNPAID : "Unpaid",
  PENDING : "Pending",
  PAID : "Paid",
  REJECTED : "Rejected",
} as const;

export type ListingPaymentStatus = (typeof ListingPaymentStatus)[keyof typeof ListingPaymentStatus]

export const PaymentType= {
  NEW_LISTING : "New Listing",
  UPGRADE : "Upgrade",
  RENEWAL : "Renewal",
} as const;

export type PaymentType = (typeof PaymentType)[keyof typeof PaymentType]

export const PaymentMethod= {
  UPI : "UPI",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod]