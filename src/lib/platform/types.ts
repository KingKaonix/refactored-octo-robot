export interface Tenant {
  id: string
  name: string
  slug: string
  vertical: string
  domain: string
  heroHeadline: string
  heroSub: string
  phone: string
  email: string
  address: string
  hours: string
  themeColor: string
  services: Service[]
  subscriptionPlan: string
  billingStatus: string
  seo: {
    metaTitle: string
    metaDescription: string
    schemaType: string
  }
}

export interface Service {
  title: string
  price: string
}

export interface Lead {
  id: string
  tenantId: string
  name: string
  phone: string
  email: string
  service: string
  message: string
  status: 'New' | 'Contacted' | 'Qualified' | 'Booked' | 'Lost'
  createdAt: string
}

export interface Booking {
  id: string
  tenantId: string
  customerName: string
  customerEmail?: string
  service: string
  date: string
  time: string
  status: 'confirmed' | 'pending' | 'cancelled'
  createdAt: string
}

export interface ReviewCampaign {
  id: string
  tenantId: string
  customer: string
  phone: string
  email?: string
  rating?: number
  status: 'SMS Sent' | 'Email Sent' | 'Review Left' | 'Feedback Received'
  platform: 'Google' | 'Yelp' | 'Facebook' | 'Pending'
  createdAt: string
}

export interface Analytics {
  totalVisitors: number
  uniqueVisitors: number
  leadCount: number
  bookingCount: number
  conversionRate: string
  clickToCallClicks: number
  clickToTextClicks: number
}

export interface BillingInfo {
  plan: string
  status: string
  nextBillingDate: string
  amount: string
  paymentMethod: string
}

export interface CMSUpdate {
  heroHeadline?: string
  heroSub?: string
  services?: Service[]
  hours?: string
  themeColor?: string
}

export interface SEOUpdate {
  metaTitle?: string
  metaDescription?: string
  schemaType?: string
}

export interface PlatformNavItem {
  label: string
  href: string
  icon?: string
}
