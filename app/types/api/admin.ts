export interface PeriodTotals {
  newUsers: number
  newProfessionals: number
  requests: number
  withOffers: number
  accepted: number
  completed: number
  cancelled: number
  billed: number
  commission: number
  averageRating: number | null
  minutesToFirstOffer: number | null
}

export interface DailyPoint {
  day: string
  requests: number
  completed: number
  billed: number
}

export interface DashboardData {
  from: string
  to: string
  totals: PeriodTotals
  previous: PeriodTotals
  daily: DailyPoint[]
  byService: {
    name: string
    color: string
    requests: number
    completed: number
    billed: number
  }[]
  cancellations: { by: string; count: number }[]
  topProfessionals: {
    accountId: string
    name: string
    completed: number
    billed: number
    rating: number | null
  }[]
  now: {
    activeUsers: number
    approvedProfessionals: number
    inProgress: number
    searching: number
    enrollmentsToReview: number
    payoutsPending: number
    payoutsPendingAmount: number
    refundsPending: number
    newMessages: number
  }
}

export interface AccountRow {
  id: string
  name: string
  email: string
  phone: string
  role: 'user' | 'admin'
  createdAt: string
  disabledAt: string | null
  isProfessional: boolean
  requests: number
}

export interface AccountDetail {
  id: string
  email: string
  role: 'user' | 'admin'
  firstName: string
  lastName: string
  documentType: string | null
  documentNumber: string
  phone: string
  photoUrl: string
  createdAt: string
  disabledAt: string | null
  disabledReason: string
  requests: number
  completed: number
  cancelled: number
  spent: number
  isProfessional: boolean
}

export type EnrollmentStatus = 'pending' | 'review' | 'approved' | 'rejected'

export interface EnrollmentRow {
  id: string
  name: string
  email: string
  phone: string
  disabledAt: string | null
  serviceId: string
  service: string
  serviceIcon: string
  serviceColor: string
  status: EnrollmentStatus
  submittedAt: string | null
  createdAt: string
}

export interface BankAccount {
  bank: string
  accountType: string
  number: string
  holder: string
  documentType: string | null
  documentNumber: string
  certificateFileId: string | null
  rutFileId: string | null
}

export interface ProfessionalAnswer {
  fieldId: string
  serviceId: string | null
  label: string
  type: string
  isRequired: boolean
  value: unknown
}

export interface ProfessionalDetail extends AccountDetail {
  bio: string
  yearsExperience: number
  workAddress: string
  workArea: string
  isAvailable: boolean
  jobs: number
  fines: number
  rating: number | null
  enrollments: {
    serviceId: string
    name: string
    icon: string
    color: string
    status: EnrollmentStatus
    rejectionReason: string
    submittedAt: string | null
    reviewedAt: string | null
  }[]
  answers: ProfessionalAnswer[]
  bankAccount: BankAccount | null
}

export interface RequestRow {
  id: string
  title: string
  status: string
  isScheduled: boolean
  startsAt: string
  createdAt: string
  area: string
  offeredPrice: number
  agreedPrice: number
  service: string
  serviceIcon: string
  serviceColor: string
  customer: string
  professional: string | null
}

export interface Person {
  id: string
  name: string
  phone: string
  photoUrl: string
  rating: number | null
}

export interface RequestDetail {
  id: string
  title: string
  status: string
  service: { id: string; name: string; icon: string; color: string }
  isScheduled: boolean
  startsAt: string
  slots: { startsAt: string; endsAt: string }[]
  area: string
  address: string
  dropAddress: string
  offeredPrice: number
  agreedPrice: number
  customer: Person | null
  professional: Person | null
  createdAt: string
  startedAt: string | null
  completedAt: string | null
  cancelledAt: string | null
  cancelledBy: string
  cancelReason: string
  selfieUrl: string
  details: {
    key: string
    label: string
    icon: string
    type: string
    isPrivate: boolean
    text: string
    items: { title: string; subtitle: string }[]
    files: { id: string; url: string }[]
  }[]
  payment: {
    amount: number
    refunded: number
    status: string
    reference: string
    createdAt: string
  } | null
  review: { rating: number; comment: string } | null
  feed: {
    done: number
    total: number
    evidences: {
      id: string
      kind: string
      category: string
      name: string
      detail: string
      fileUrl: string
      createdAt: string
    }[]
  }
  messages: { id: string; senderId: string; text: string; createdAt: string }[]
}

export interface PaymentRow {
  id: string
  title: string
  customer: string
  method: string
  amount: number
  refunded: number
  status: string
  provider: string
  reference: string
  createdAt: string
  requestStatus: string
}

export interface PayoutRow {
  id: string
  accountId: string
  professional: string
  periodStart: string
  periodEnd: string
  jobs: number
  gross: number
  commission: number
  fines: number
  net: number
  status: 'pending' | 'paid'
  reference: string
  paidAt: string | null
}

export interface PayoutDetail extends PayoutRow {
  commissionTax: number
  incomeWithholding: number
  icaWithholding: number
  items: {
    requestId: string
    title: string
    serviceName: string
    serviceIcon: string
    serviceColor: string
    completedAt: string
    amount: number
  }[]
  fineItems: { id: string; title: string; amount: number; createdAt: string }[]
}

export type CampaignChannel = 'push' | 'email'

export interface Campaign {
  id: string
  channel: CampaignChannel
  audience: 'all' | 'users' | 'professionals'
  title: string
  message: string
  recipients: number
  failed: number
  createdAt: string
}

export type CampaignInput = Pick<
  Campaign,
  'channel' | 'audience' | 'title' | 'message'
>

export interface ChannelStatus {
  isPushReady: boolean
  isMailReady: boolean
  mailFrom: string
  devices: Record<string, number>
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  status: 'new' | 'read' | 'answered'
  createdAt: string
}

export interface AuditRow {
  id: string
  action: string
  entity: string
  entityId: string
  payload: Record<string, unknown> | null
  createdAt: string
  admin: string | null
}
