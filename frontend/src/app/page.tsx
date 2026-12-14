import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Award01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  CrownIcon,
  MicroscopeIcon,
  ShieldCheckIcon,
  SmileIcon,
  StethoscopeIcon,
  UserGroupIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import Hero from "@/components/home/Hero";
import SectionHeading from "@/components/ui/SectionHeading";
import IconBadge from "@/components/ui/IconBadge";
import ServiceCard from "@/components/services/ServiceCard";
import VisitUs from "@/components/clinic/VisitUs";
import CtaBand from "@/components/clinic/CtaBand";
import { getClinic, getServices } from "@/lib/api";
import type { Clinic } from "@/lib/types";

const WHY_US = [
  { icon: ShieldCheckIcon, title: "Strict sterilisation", text: "Every instrument is sterilised and single-use items are never reused — your safety comes first." },
  { icon: MicroscopeIcon, title: "Modern equipment", text: "Digital X-rays and up-to-date techniques for accurate diagnosis and comfortable treatment." },
  { icon: Wallet01Icon, title: "Transparent pricing", text: "We explain options and costs before treatment begins. No surprises on the bill." },
  { icon: UserGroupIcon, title: "Care for all ages", text: "From a child's first check-up to implants for grandparents — the whole family in one place." },
];

const STEPS = [
  { icon: Calendar03Icon, title: "Book", text: "Pick a time online, call or message us on WhatsApp." },
  { icon: StethoscopeIcon, title: "Consult", text: "A full check-up and a clear, written treatment plan." },
  { icon: Award01Icon, title: "Treat", text: "Comfortable treatment with modern materials." },
  { icon: SmileIcon, title: "Smile", text: "Follow-up care and tips to keep your smile healthy." },
];

function jsonLd(c: Clinic) {
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: c.name,
    telephone: c.phoneIntl,
    email: c.email,
    sameAs: [c.facebook],
    address: {
      "@type": "PostalAddress",
      streetAddress: "House #1117, Road #09, Mirpur DOHS",
      addressLocality: "Dhaka",
      postalCode: "1216",
      addressCountry: "BD",
    },
    openingHoursSpecification: c.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: h.open,
      closes: h.close,
    })),
  };
}

export default async function HomePage() {
  const [clinic, services] = await Promise.all([getClinic(), getServices(true)]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(clinic)) }} />
      <Hero clinic={clinic} />

      {/* Services */}
      <Container maxWidth="lg" component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <SectionHeading
          eyebrow="Our services"
          title="Complete dental care under one roof"
          subtitle="Preventive, restorative and cosmetic treatments delivered with a gentle touch."
        />
        <Grid container spacing={3}>
          {services.map((s) => (
            <Grid key={s.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <ServiceCard service={s} />
            </Grid>
          ))}
        </Grid>
        <Box sx={{ textAlign: "center", mt: 5 }}>
          <Button href="/services" variant="outlined" size="large" endIcon={<HugeiconsIcon icon={ArrowRight01Icon} size={18} />}>
            View all services
          </Button>
        </Box>
      </Container>

      {/* Why us */}
      <Box component="section" id="why-us" sx={{ py: { xs: 8, md: 12 }, bgcolor: "background.paper", borderBlock: "1px solid", borderColor: "divider", scrollMarginTop: 80 }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 5, md: 8 }} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 5 }}>
              <SectionHeading
                align="left"
                eyebrow="Why choose us"
                title="Dentistry you can trust, close to home"
                subtitle={`${clinic.recommendRate}% of reviewers on Facebook recommend us, and ${clinic.followers} neighbours follow our work. Here's what makes the difference.`}
              />
              <Button href="/appointment" variant="contained" size="large" startIcon={<HugeiconsIcon icon={Calendar03Icon} size={20} />} sx={{ mt: -2 }}>
                Book your visit
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 7 }}>
              <Grid container spacing={2.5}>
                {WHY_US.map((w) => (
                  <Grid key={w.title} size={{ xs: 12, sm: 6 }}>
                    <Card sx={{ p: 3, height: "100%", bgcolor: "background.default" }}>
                      <IconBadge icon={w.icon} size={48} />
                      <Typography variant="h5" component="h3" sx={{ mt: 2, mb: 1 }}>{w.title}</Typography>
                      <Typography color="text.secondary">{w.text}</Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Featured treatment */}
      <Container maxWidth="lg" component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <Card sx={{ p: { xs: 3, md: 6 }, overflow: "hidden", position: "relative" }}>
          <Grid container spacing={{ xs: 4, md: 6 }} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Chip label="Featured treatment" color="primary" variant="outlined" sx={{ mb: 2 }} />
              <Typography variant="h3" component="h2" gutterBottom>Zirconia crowns &amp; bridges</Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Missing or damaged teeth? Metal-free zirconia restorations are strong, biocompatible and shade-matched to your natural teeth —
                so no one can tell the difference. See our before-and-after results on Facebook.
              </Typography>
              <Stack spacing={1.25} sx={{ mb: 4 }}>
                {["Natural translucency, no dark gum line", "Extremely durable for back-teeth chewing", "Usually completed in two visits"].map((t) => (
                  <Stack key={t} direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                    <Box sx={{ color: "primary.main", display: "flex" }}><HugeiconsIcon icon={CheckmarkCircle02Icon} size={20} /></Box>
                    <Typography>{t}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <Button href="/appointment?service=crowns-bridges" variant="contained" size="large">Book a consultation</Button>
                <Button href={clinic.facebook} target="_blank" rel="noopener" size="large">See results on Facebook</Button>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Grid container spacing={2}>
                {[
                  { label: "Before", tone: "linear-gradient(160deg, #CBB89A, #A8936F)" },
                  { label: "After", tone: "linear-gradient(160deg, #F4FBFC, #DDF1F3)" },
                ].map((p) => (
                  <Grid key={p.label} size={6}>
                    <Box sx={{ aspectRatio: "3 / 4", borderRadius: "22px", background: p.tone, display: "grid", placeItems: "center", position: "relative", border: "1px solid", borderColor: "divider" }}>
                      <Box sx={{ color: p.label === "After" ? "#0B7A87" : "#6B5A3E", opacity: 0.85 }}>
                        <HugeiconsIcon icon={CrownIcon} size={72} strokeWidth={1.2} />
                      </Box>
                      <Chip label={p.label} size="small" sx={{ position: "absolute", top: 12, left: 12, bgcolor: "rgba(255,255,255,.9)", color: "#0F2333" }} />
                    </Box>
                  </Grid>
                ))}
              </Grid>
              {/* TODO: replace these placeholders with the clinic's own before/after photos (public/gallery + next/image). */}
            </Grid>
          </Grid>
        </Card>
      </Container>

      {/* Process */}
      <Container maxWidth="lg" component="section" sx={{ pb: { xs: 8, md: 12 } }}>
        <SectionHeading eyebrow="How it works" title="Your visit in four simple steps" />
        <Grid container spacing={3}>
          {STEPS.map((s, i) => (
            <Grid key={s.title} size={{ xs: 12, sm: 6, md: 3 }}>
              <Stack spacing={1.5} sx={{ alignItems: "flex-start" }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", width: "100%" }}>
                  <IconBadge icon={s.icon} size={48} />
                  <Typography sx={{ fontWeight: 800, fontSize: "2rem", color: "divider", lineHeight: 1, WebkitTextStroke: "1px var(--mui-palette-text-secondary)", opacity: 0.35 }}>
                    0{i + 1}
                  </Typography>
                </Stack>
                <Typography variant="h5" component="h3">{s.title}</Typography>
                <Typography color="text.secondary">{s.text}</Typography>
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Visit */}
      <Container maxWidth="lg" component="section" sx={{ pb: { xs: 8, md: 12 } }}>
        <SectionHeading eyebrow="Visit us" title="Find us in Mirpur DOHS" subtitle={clinic.hoursNote} />
        <VisitUs clinic={clinic} />
      </Container>

      <CtaBand clinic={clinic} />
    </>
  );
}
