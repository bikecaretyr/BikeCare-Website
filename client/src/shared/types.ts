export type Role = 'superadmin' | 'admin' | 'manager' | 'employee'

export interface User {
  _id?: string
  id?: string
  name: string
  email: string
  role: Role
  branch?: Branch | string | null
  phone?: string
  isActive?: boolean
}

export interface Branch {
  _id: string
  name: string
  code: string
  address?: { street?: string; city?: string; state?: string; pincode?: string }
  phone?: string
  phoneType?: 'mobile' | 'landline'
  whatsapp?: string
  googleMapsUrl?: string
  email?: string
  workingHours?: { open: string; close: string; days?: string[] }
  isActive: boolean
  gst?: GstDetails
}

export interface GstDetails {
  number?: string
  partsHsn?: string
  labourSac?: string
  partsRate?: number
  labourRate?: number
}

export interface ExtraItem {
  kind: 'part' | 'labour'
  description: string
  qty: number
  rate: number
}

export interface Service {
  _id: string
  name: string
  description?: string
  price: number
  priceType: 'fixed' | 'starting_from' | 'on_request'
  category: string
  durationMinutes: number
  isActive: boolean
}

// Structured spare item used in job cards
export interface SpareItem {
  partId?: string
  partNumber?: string // primary identifier — snapshot at time of job
  partName: string
  vendorBatchId?: string
  vendorName?: string
  sellingPrice: number
  qty: number
}

export interface JobCard {
  _id: string
  jobNo: string
  branch?: Branch | string
  vehicleNumber: string
  brand: string
  model?: string
  kmReading?: number
  customerName?: string
  customerPhone?: string
  serviceInDate: string
  expectedDelivery?: string
  actualDelivery?: string
  serviceMode: string
  complaint?: string
  mechanic: string
  engineOil?: string
  sparesUsed?: SpareItem[] // always structured array — never a string
  workDone?: string
  extraItems?: ExtraItem[]
  invoice?: Omit<GstDetails, 'number'> & { number?: string; issuedAt?: string; gstin?: string }
  status: JobStatus
  labourCharge: number
  waterWash: number
  sparesCost: number
  discount: number
  totalAmount: number
  paymentMode: StoredPaymentMode
  paymentStatus: PaymentStatus
  paidAmount: number
  balanceAmount: number
  paymentHistory: PaymentRecord[]
  creditCollected?: boolean
  creditCollectedAt?: string
  creditCollectedMode?: string
  createdAt: string
}

export type PaymentMode = 'Cash' | 'UPI' | 'Card'
/** Older job records may still hold 'Credit' */
export type StoredPaymentMode = PaymentMode | 'Credit'
export type PaymentStatus = 'Paid' | 'Pending' | 'Partial'

export interface PaymentRecord {
  amount: number
  mode: StoredPaymentMode
  paidAt: string
  note?: string
}

export interface PaymentInput {
  amount: number
  mode: PaymentMode
  note?: string
}

export type JobStatus = 'Received' | 'In Progress' | 'Ready' | 'Delivered' | 'Cancelled'

// Vendor batch embedded inside a Part
export interface VendorBatch {
  _id: string
  vendorId: string | Vendor
  vendorName: string
  purchasePrice: number
  sellingPrice: number
  stock: number
  purchasedAt: string
  isActive: boolean
}

export interface Part {
  _id: string
  partNumber: string
  partName: string
  brand?: string
  shelf?: string
  branch?: Branch | string
  vendorBatches: VendorBatch[]
  totalStock: number
  minStock: number
  isActive: boolean
  isLowStock?: boolean
  stockValue?: number
  lastRestockedAt?: string
  createdAt?: string
}

export interface Vendor {
  _id: string
  name: string
  phone?: string
  paymentDueDays: number
  vehicleModels: string[]
  branches: (Branch | string)[]
  isActive: boolean
  isLegacy?: boolean
  createdAt: string
}

export interface PurchaseItem {
  partId: string
  qty: number
  purchaseCost: number
  sellingPrice: number
}

export interface Purchase {
  _id: string
  vendor: Vendor | string
  branch: Branch | string
  items: PurchaseItem[]
  miscCost: number
  totalCost: number
  paymentDueDate?: string
  paymentPaid: boolean
  paymentPaidAt?: string
  notes?: string
  createdAt: string
}

export interface Booking {
  _id: string
  bookingRef: string
  branch?: Branch | string
  customerName: string
  customerPhone: string
  customerEmail?: string
  vehicleNumber?: string
  vehicleBrand?: string
  vehicleModel?: string
  serviceRequested?: { _id?: string; name: string; price?: number }[]
  serviceNote?: string
  preferredDate: string
  status: 'Pending' | 'Confirmed' | 'Rejected' | 'Completed' | 'Cancelled'
  adminNote?: string
  confirmedBy?: { name: string }
  convertedToJobCard?: string
  createdAt: string
}

// The approvals api always fills requestedBy, even when the server sends only an ID
export interface ApprovalRequestedBy {
  _id?: string
  name: string
  role: string
}

export interface ApprovalRequest {
  _id: string
  type: string
  requestedBy?: ApprovalRequestedBy
  branch?: Branch | string
  targetModel: string
  targetId: string
  currentData?: Record<string, unknown>
  requestedData?: Record<string, unknown>
  reason?: string
  status: 'Pending' | 'Approved' | 'Rejected'
  reviewedBy?: { name: string }
  reviewNote?: string
  createdAt: string
}

export interface Employee {
  _id: string
  name: string
  email: string
  role: string
  branch?: Branch | string | null
  phone?: string
  phoneType?: 'mobile' | 'landline'
  isActive: boolean
}

export interface Notification {
  _id: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export type Paged<K extends string, T> = {
  count: number
  total: number
  page: number
  pages: number
} & Record<K, T[]>

export interface Summary {
  unreadCount: number
  notifications: Notification[]
  pendingApprovals: number
  pendingBookings: number
}

export type * from './reportTypes'
export type * from './tradeTypes'
