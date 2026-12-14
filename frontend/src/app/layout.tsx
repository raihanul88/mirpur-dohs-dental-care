import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import Box from "@mui/material/Box";
import ThemeRegistry from "@/theme/ThemeRegistry";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingContact from "@/components/layout/FloatingContact";
import { getClinic } from "@/lib/api";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mirpur DOHS Oral and Dental Care | Dentist in Mirpur, Dhaka",
    template: "%s | Mirpur DOHS Oral and Dental Care",
  },
  description:
    "Family dental clinic in Mirpur DOHS, Dhaka. Check-ups, scaling, root canal, zirconia crowns & bridges, implants, braces and more. Open every day. Call 01768-997949.",
  keywords: ["dentist Mirpur", "dental clinic Mirpur DOHS", "root canal Dhaka", "zirconia bridge", "dental implant Dhaka"],
  openGraph: {
    type: "website",
    siteName: "Mirpur DOHS Oral and Dental Care",
    locale: "en_BD",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F9FA" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1418" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const clinic = await getClinic();
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="class" defaultMode="system" />
        <ThemeRegistry>
          <Header clinic={clinic} />
          <Box component="main" sx={{ minHeight: "60vh" }}>
            {children}
          </Box>
          <Footer clinic={clinic} />
          <FloatingContact clinic={clinic} />
        </ThemeRegistry>
      </body>
    </html>
  );
}
