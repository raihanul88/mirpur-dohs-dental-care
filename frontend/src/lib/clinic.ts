import type { Clinic, HoursSession } from "./types";

// Used only when the API is unreachable. Keep in sync with backend/internal/seed.
export const clinicFallback: Clinic = {
  name: "Mirpur DOHS Oral and Dental Care",
  tagline: "Gentle, modern dentistry for the whole family in Mirpur DOHS.",
  address: "House #1117, Road #09, Mirpur DOHS, Mirpur, Dhaka 1216, Bangladesh",
  phone: "01768-997949",
  phoneIntl: "+8801768997949",
  whatsapp: "8801768997949",
  email: "mdoadc@gmail.com",
  facebook: "https://www.facebook.com/mdoadc",
  mapQuery: "House 1117, Road 9, Mirpur DOHS, Dhaka 1216",
  followers: "37K",
  recommendRate: 100,
  reviewCount: 65,
  hours: [
    { label: "Morning", open: "11:30", close: "13:00" },
    { label: "Evening", open: "16:00", close: "22:00" },
  ],
  hoursNote: "Open every day. Please call before visiting.",
};

/** "16:00" -> "4:00 PM" */
export function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatSession(s: HoursSession): string {
  return `${to12h(s.open)} – ${to12h(s.close)}`;
}

export const whatsappLink = (c: Clinic, text = "Hello! I'd like to book a dental appointment.") =>
  `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text)}`;

export const mapEmbedUrl = (c: Clinic) =>
  `https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&output=embed`;

export const mapLink = (c: Clinic) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery)}`;
