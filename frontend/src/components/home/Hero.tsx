import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Calendar03Icon,
  Call02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DentalToothIcon,
  Facebook01Icon,
  ThumbsUpIcon,
} from "@hugeicons/core-free-icons";
import type { Clinic } from "@/lib/types";
import { formatSession } from "@/lib/clinic";
import OpenStatus from "@/components/clinic/OpenStatus";

function FloatCard({ icon, title, subtitle, sx }: { icon: IconSvgElement; title: string; subtitle: string; sx: object }) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        p: 1.5,
        pr: 2.5,
        borderRadius: "18px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "rgba(var(--mui-palette-background-paperChannel) / 0.92)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 20px 40px -20px rgba(15,35,51,.35)",
        ...sx,
      }}
    >
      <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", color: "primary.main", bgcolor: "rgba(var(--mui-palette-primary-mainChannel) / 0.12)" }}>
        <HugeiconsIcon icon={icon} size={20} />
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 800, lineHeight: 1.2, fontSize: ".95rem" }}>{title}</Typography>
        <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
      </Box>
    </Paper>
  );
}

export default function Hero({ clinic }: { clinic: Clinic }) {
  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        overflow: "hidden",
        mt: { xs: -8, md: -9.5 },
        pt: { xs: 14, md: 18 },
        pb: { xs: 8, md: 12 },
        background:
          "radial-gradient(900px 500px at 85% 10%, rgba(var(--mui-palette-primary-mainChannel) / 0.16), transparent 60%), radial-gradient(700px 400px at 0% 90%, rgba(43,179,192,.12), transparent 60%)",
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 6, md: 8 }} sx={{ alignItems: "center" }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={3} sx={{ alignItems: "flex-start" }}>
              <OpenStatus hours={clinic.hours} />
              <Typography variant="h1">
                Healthy smiles,{" "}
                <Box component="span" sx={{ background: "linear-gradient(90deg, var(--mui-palette-primary-main), #2BB3C0)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                  gentle care
                </Box>{" "}
                in Mirpur DOHS.
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 520 }}>
                From routine check-ups to root canals, zirconia bridges and implants — modern, honest dentistry for the whole family, every day of the week.
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ width: { xs: "100%", sm: "auto" } }}>
                <Button href="/appointment" size="large" variant="contained" startIcon={<HugeiconsIcon icon={Calendar03Icon} size={20} />}>
                  Book an appointment
                </Button>
                <Button href={`tel:${clinic.phoneIntl}`} size="large" variant="outlined" startIcon={<HugeiconsIcon icon={Call02Icon} size={20} />}>
                  Call {clinic.phone}
                </Button>
              </Stack>
              <Stack direction="row" spacing={2} sx={{ alignItems: "center", pt: 1 }}>
                <Box sx={{ width: 44, height: 44, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", bgcolor: "#1877F2" }}>
                  <HugeiconsIcon icon={ThumbsUpIcon} size={22} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, lineHeight: 1.2 }}>{clinic.recommendRate}% recommend</Typography>
                  <Typography variant="body2" color="text.secondary">from {clinic.reviewCount} Facebook reviews</Typography>
                </Box>
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ position: "relative", maxWidth: 520, mx: "auto", aspectRatio: "1 / 1" }}>
              <Box
                sx={{
                  position: "absolute",
                  inset: { xs: "6% 4%", md: "4%" },
                  borderRadius: "40px",
                  background: "linear-gradient(145deg, #0B7A87 0%, #23A9B6 55%, #7FDDE4 100%)",
                  boxShadow: "0 40px 80px -40px rgba(11,122,135,.8)",
                  overflow: "hidden",
                  display: "grid",
                  placeItems: "center",
                  "&::before": { content: '""', position: "absolute", width: "70%", height: "70%", borderRadius: "50%", border: "1px solid rgba(255,255,255,.25)" },
                  "&::after": { content: '""', position: "absolute", width: "95%", height: "95%", borderRadius: "50%", border: "1px solid rgba(255,255,255,.15)" },
                }}
              >
                <Box sx={{ color: "#fff", filter: "drop-shadow(0 18px 30px rgba(0,0,0,.18))", position: "relative", zIndex: 1 }}>
                  <HugeiconsIcon icon={DentalToothIcon} size={180} strokeWidth={1} />
                </Box>
              </Box>
              <FloatCard
                icon={Clock01Icon}
                title="Open every day"
                subtitle={clinic.hours.map(formatSession).join(" · ")}
                sx={{ top: { xs: "0%", md: "8%" }, left: { xs: "0%", md: "-8%" } }}
              />
              <FloatCard icon={ThumbsUpIcon} title={`${clinic.recommendRate}% recommend`} subtitle={`${clinic.reviewCount} reviews`} sx={{ bottom: { xs: "4%", md: "14%" }, left: { xs: "0%", md: "-4%" } }} />
              <FloatCard icon={Facebook01Icon} title={`${clinic.followers} followers`} subtitle="on Facebook" sx={{ bottom: { xs: "22%", md: "38%" }, right: { xs: "0%", md: "-6%" }, display: { xs: "none", sm: "flex" } }} />
            </Box>
          </Grid>
        </Grid>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.5, sm: 4 }} sx={{ mt: { xs: 6, md: 8 }, justifyContent: "center", color: "text.secondary" }}>
          {["Sterilised instruments", "Digital X-rays", "Transparent treatment plans", "Family-friendly"].map((t) => (
            <Stack key={t} direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box sx={{ color: "primary.main", display: "flex" }}><HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} /></Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{t}</Typography>
            </Stack>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
