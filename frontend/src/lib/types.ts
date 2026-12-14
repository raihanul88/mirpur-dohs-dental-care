export type Service = {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  icon: string;
  durationMinutes: number;
  featured: boolean;
  sortOrder: number;
};

export type HoursSession = { label: string; open: string; close: string };

export type Clinic = {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  phoneIntl: string;
  whatsapp: string;
  email: string;
  facebook: string;
  mapQuery: string;
  followers: string;
  recommendRate: number;
  reviewCount: number;
  hours: HoursSession[];
  hoursNote: string;
};

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Appointment = {
  id: number;
  name: string;
  phone: string;
  email: string;
  serviceId: number | null;
  serviceName?: string;
  preferredDate: string;
  preferredSlot: string;
  message: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
};

export type ContactMessage = {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type ApiErrorBody = { error: string; fields?: Record<string, string> };
