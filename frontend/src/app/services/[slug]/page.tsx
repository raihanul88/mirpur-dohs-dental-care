import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, Call02Icon, Time04Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import PageHeader from "@/components/ui/PageHeader";
import IconBadge from "@/components/ui/IconBadge";
import ServiceCard from "@/components/services/ServiceCard";
import { getClinic, getService, getServices } from "@/lib/api";
import { serviceIcon } from "@/lib/icons";
import { whatsappLink } from "@/lib/clinic";

export async function generateStaticParams() {
  const services = await getServices();
  // Cache Components needs at least one param; the fallback slug 404s cleanly.
  return services.length ? services.map((s) => ({ slug: s.slug })) : [{ slug: "consultation-checkup" }];
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Service not found" };
  return { title: service.name, description: service.shortDescription };
}

export default async function ServiceDetailPage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const [service, clinic, all] = await Promise.all([getService(slug), getClinic(), getServices()]);
  if (!service) notFound();
  const related = all.filter((s) => s.id !== service.id).slice(0, 3);

  return (
    <>
      <PageHeader crumbs={[{ href: "/services", label: "Services" }, { label: service.name }]} title={service.name} subtitle={service.shortDescription} />
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <IconBadge icon={serviceIcon(service.icon)} size={72} />
            <Typography variant="h3" component="h2" sx={{ mt: 3, mb: 2 }}>About this treatment</Typography>
            <Typography variant="subtitle1" color="text.secondary">{service.description}</Typography>
            <Divider sx={{ my: 4 }} />
            <Typography variant="h5" component="h3" gutterBottom>What to expect</Typography>
            <Stack component="ol" spacing={1.5} sx={{ pl: 2.5, color: "text.secondary", m: 0 }}>
              <li>A consultation and examination to confirm this treatment is right for you.</li>
              <li>A clear explanation of the procedure, number of visits and total cost.</li>
              <li>Treatment with local anaesthesia where needed, so you stay comfortable.</li>
              <li>After-care advice and a follow-up check if required.</li>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ p: { xs: 3, md: 4 }, position: { md: "sticky" }, top: { md: 100 } }}>
              <Typography variant="h5" gutterBottom>Book {service.name.toLowerCase()}</Typography>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "text.secondary", mb: 3 }}>
                <HugeiconsIcon icon={Time04Icon} size={18} />
                <Typography variant="body2">Typical session: about {service.durationMinutes} minutes</Typography>
              </Stack>
              <Stack spacing={1.5}>
                <Button href={`/appointment?service=${service.slug}`} variant="contained" size="large" startIcon={<HugeiconsIcon icon={Calendar03Icon} size={20} />}>
                  Book online
                </Button>
                <Button href={`tel:${clinic.phoneIntl}`} variant="outlined" size="large" startIcon={<HugeiconsIcon icon={Call02Icon} size={20} />}>
                  Call {clinic.phone}
                </Button>
                <Button
                  href={whatsappLink(clinic, `Hello! I'd like to ask about ${service.name}.`)}
                  target="_blank"
                  rel="noopener"
                  size="large"
                  startIcon={<HugeiconsIcon icon={WhatsappIcon} size={20} />}
                >
                  Ask on WhatsApp
                </Button>
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
                Cost depends on your case and is confirmed after examination.
              </Typography>
            </Card>
          </Grid>
        </Grid>

        {related.length > 0 && (
          <Box sx={{ mt: { xs: 8, md: 12 } }}>
            <Typography variant="h3" component="h2" sx={{ mb: 3 }}>Other services</Typography>
            <Grid container spacing={3}>
              {related.map((s) => (
                <Grid key={s.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <ServiceCard service={s} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Container>
    </>
  );
}
