export const ServiceProductInquiryStatus= {
  PENDING : "Pending",
  RESOLVED : "Resolved",
  REJECTED : "Rejected",
} as const;

export type ServiceProductInquiryStatus = (typeof ServiceProductInquiryStatus)[keyof typeof ServiceProductInquiryStatus];


export const InquiryPreferredContact= {
  WHATSAPP : "WhatsApp",
  PHONE : "Phone",
} as const;

export type InquiryPreferredContact = (typeof InquiryPreferredContact)[keyof typeof InquiryPreferredContact];