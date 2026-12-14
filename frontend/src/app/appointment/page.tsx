import type { Metadata } from "next";
import { Suspense } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Call02Icon, Clock01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import PageHeader from "@/components/ui/PageHeader";
import IconBadge from "@/components/ui/IconBadge";
import AppointmentForm from "@/components/forms/AppointmentForm";
import { getClinic, getServices } from "@/lib/api";
import { formatSession } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Request a dental appointment at Mirpur DOHS Oral and Dental Care online. Open every day.",
};

export default async function AppointmentPage() {
  const [clinic, services] = await Promise.all([getClinic(), getServices()]);
  return (
    <>
      <PageHeader crumbs={[{ label: "Book appointment" }]} title="Book an appointment" subtitle="Choose a time that suits you. We'll call to confirm — it takes less than a minute." />
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Suspense fallback={<Skeleton variant="rounded" height={640} sx={{ borderRadius: "22px" }} />}>
              <AppointmentForm services={services} clinic={clinic} />
            </Suspense>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={2.5} sx={{ position: { md: "sticky" }, top: { md: 100 } }}>
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={2}>
                  <IconBadge icon={Clock01Icon} size={44} />
                  <Box>
                    <Typography variant="h6" gutterBottom>Consulting hours</Typography>
                    {clinic.hours.map((h) => (
                      <Typography key={h.label} variant="body2" color="text.secondary">
                        {h.label}: {formatSession(h)}
                      </Typography>
                    ))}
                  </Box>
                </Stack>
              </Card>
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={2}>
                  <IconBadge icon={Call02Icon} size={44} />
                  <Box>
                    <Typography variant="h6" gutterBottom>Prefer to call?</Typography>
                    <Typography variant="body2" color="text.secondary">
                      <a href={`tel:${clinic.phoneIntl}`} style={{ color: "inherit", fontWeight: 700 }}>{clinic.phone}</a>
                      <br />Phone &amp; WhatsApp
                    </Typography>
                  </Box>
                </Stack>
              </Card>
              <Card sx={{ p: 3 }}>
                <Stack direction="row" spacing={2}>
                  <IconBadge icon={Location01Icon} size={44} />
                  <Box>
                    <Typography variant="h6" gutterBottom>Location</Typography>
                    <Typography variant="body2" color="text.secondary">{clinic.address}</Typography>
                  </Box>
                </Stack>
              </Card>
              <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
                Dental emergency? Please call us directly instead of booking online.
              </Typography>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
