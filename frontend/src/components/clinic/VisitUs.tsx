import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { Call02Icon, Clock01Icon, Location01Icon, Mail01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import type { Clinic } from "@/lib/types";
import { formatSession, mapEmbedUrl, mapLink, whatsappLink } from "@/lib/clinic";
import IconBadge from "@/components/ui/IconBadge";
import OpenStatus from "./OpenStatus";

export default function VisitUs({ clinic }: { clinic: Clinic }) {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Card sx={{ p: { xs: 3, md: 4 }, height: "100%" }}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <IconBadge icon={Clock01Icon} size={46} />
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h5" gutterBottom>Consulting hours</Typography>
                {clinic.hours.map((h) => (
                  <Stack key={h.label} direction="row" sx={{ justifyContent: "space-between", py: 0.5 }}>
                    <Typography color="text.secondary">{h.label}</Typography>
                    <Typography sx={{ fontWeight: 600 }}>{formatSession(h)}</Typography>
                  </Stack>
                ))}
                <Box sx={{ mt: 1.5 }}>
                  <OpenStatus hours={clinic.hours} size="small" />
                </Box>
              </Box>
            </Stack>
            <Divider />
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <IconBadge icon={Location01Icon} size={46} />
              <Box>
                <Typography variant="h5" gutterBottom>Address</Typography>
                <Typography color="text.secondary">{clinic.address}</Typography>
                <Button href={mapLink(clinic)} target="_blank" rel="noopener" size="small" sx={{ mt: 1, ml: -1.25 }}>
                  Get directions
                </Button>
              </Box>
            </Stack>
            <Divider />
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <IconBadge icon={Mail01Icon} size={46} />
              <Box>
                <Typography variant="h5" gutterBottom>Contact</Typography>
                <Typography color="text.secondary">{clinic.phone}</Typography>
                <Typography color="text.secondary">{clinic.email}</Typography>
              </Box>
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Button fullWidth variant="contained" href={`tel:${clinic.phoneIntl}`} startIcon={<HugeiconsIcon icon={Call02Icon} size={18} />}>
                Call now
              </Button>
              <Button fullWidth variant="outlined" href={whatsappLink(clinic)} target="_blank" rel="noopener" startIcon={<HugeiconsIcon icon={WhatsappIcon} size={18} />}>
                WhatsApp
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 7 }}>
        <Card sx={{ height: "100%", minHeight: 360, overflow: "hidden", p: 0 }}>
          <Box
            component="iframe"
            title={`Map to ${clinic.name}`}
            src={mapEmbedUrl(clinic)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sx={{ border: 0, width: "100%", height: "100%", minHeight: 360, display: "block" }}
          />
        </Card>
      </Grid>
    </Grid>
  );
}
