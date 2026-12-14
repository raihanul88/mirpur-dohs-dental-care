import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { Call02Icon, Clock01Icon, Facebook01Icon, Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import type { Clinic } from "@/lib/types";
import { formatSession, mapLink } from "@/lib/clinic";
import { getYear } from "@/lib/api";
import Logo from "./Logo";

const linkSx = { color: "text.secondary", "&:hover": { color: "primary.main" } } as const;

export default async function Footer({ clinic }: { clinic: Clinic }) {
  const year = await getYear();
  return (
    <Box component="footer" sx={{ mt: 10, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Grid container spacing={{ xs: 5, md: 6 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Logo />
            <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 340 }}>
              {clinic.tagline}
            </Typography>
            <Link href={clinic.facebook} target="_blank" rel="noopener" sx={{ ...linkSx, mt: 2, display: "inline-flex", alignItems: "center", gap: 1 }}>
              <HugeiconsIcon icon={Facebook01Icon} size={18} /> {clinic.followers} followers on Facebook
            </Link>
          </Grid>

          <Grid size={{ xs: 6, md: 2 }}>
            <Typography variant="h6" gutterBottom>Clinic</Typography>
            <Stack spacing={1}>
              <Link href="/services" sx={linkSx}>Services</Link>
              <Link href="/appointment" sx={linkSx}>Book appointment</Link>
              <Link href="/contact" sx={linkSx}>Contact</Link>
              <Link href="/#why-us" sx={linkSx}>Why choose us</Link>
            </Stack>
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <Typography variant="h6" gutterBottom>Consulting hours</Typography>
            <Stack spacing={1}>
              {clinic.hours.map((h) => (
                <Stack key={h.label} direction="row" spacing={1} sx={{ alignItems: "center", color: "text.secondary" }}>
                  <HugeiconsIcon icon={Clock01Icon} size={16} />
                  <Typography variant="body2">{formatSession(h)}</Typography>
                </Stack>
              ))}
              <Typography variant="body2" color="text.secondary">{clinic.hoursNote}</Typography>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Typography variant="h6" gutterBottom>Get in touch</Typography>
            <Stack spacing={1.25}>
              <Link href={mapLink(clinic)} target="_blank" rel="noopener" sx={{ ...linkSx, display: "flex", gap: 1 }}>
                <Box component="span" sx={{ mt: "3px" }}><HugeiconsIcon icon={Location01Icon} size={16} /></Box>
                <Typography variant="body2" component="span">{clinic.address}</Typography>
              </Link>
              <Link href={`tel:${clinic.phoneIntl}`} sx={{ ...linkSx, display: "flex", alignItems: "center", gap: 1 }}>
                <HugeiconsIcon icon={Call02Icon} size={16} /> <Typography variant="body2" component="span">{clinic.phone}</Typography>
              </Link>
              <Link href={`mailto:${clinic.email}`} sx={{ ...linkSx, display: "flex", alignItems: "center", gap: 1 }}>
                <HugeiconsIcon icon={Mail01Icon} size={16} /> <Typography variant="body2" component="span">{clinic.email}</Typography>
              </Link>
            </Stack>
          </Grid>
        </Grid>
        <Divider sx={{ my: 4 }} />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ justifyContent: "space-between", color: "text.secondary" }}>
          <Typography variant="body2">© {year} {clinic.name}. All rights reserved.</Typography>
          <Typography variant="body2">House #1117, Road #09, Mirpur DOHS, Dhaka</Typography>
        </Stack>
      </Container>
    </Box>
  );
}
