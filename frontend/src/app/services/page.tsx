import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import PageHeader from "@/components/ui/PageHeader";
import ServiceCard from "@/components/services/ServiceCard";
import CtaBand from "@/components/clinic/CtaBand";
import { getClinic, getServices } from "@/lib/api";

export const metadata: Metadata = {
  title: "Dental Services",
  description: "Check-ups, scaling, fillings, root canal, zirconia crowns & bridges, implants, braces, whitening, kids dentistry and more in Mirpur DOHS.",
};

export default async function ServicesPage() {
  const [clinic, services] = await Promise.all([getClinic(), getServices()]);
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Services" }]}
        title="Dental services"
        subtitle="Everything your family needs for healthy teeth and a confident smile — explained clearly, priced honestly."
      />
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        {services.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: "center", py: 8 }}>
            Services are loading. Please call {clinic.phone} for details.
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {services.map((s) => (
              <Grid key={s.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ServiceCard service={s} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
      <CtaBand clinic={clinic} />
    </>
  );
}
