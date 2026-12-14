import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import PageHeader from "@/components/ui/PageHeader";
import ContactForm from "@/components/forms/ContactForm";
import VisitUs from "@/components/clinic/VisitUs";
import { getClinic } from "@/lib/api";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call 01768-997949, WhatsApp or visit us at House #1117, Road #09, Mirpur DOHS, Dhaka.",
};

export default async function ContactPage() {
  const clinic = await getClinic();
  return (
    <>
      <PageHeader crumbs={[{ label: "Contact" }]} title="Contact us" subtitle="Call, WhatsApp, email or drop by — we're here every day." />
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        <VisitUs clinic={clinic} />
        <Grid container sx={{ mt: { xs: 5, md: 8 }, justifyContent: "center" }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box id="message">
              <ContactForm />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
