import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, Call02Icon } from "@hugeicons/core-free-icons";
import type { Clinic } from "@/lib/types";

export default function CtaBand({ clinic }: { clinic: Clinic }) {
  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: { xs: "24px", md: "32px" },
          px: { xs: 3, md: 8 },
          py: { xs: 5, md: 7 },
          color: "#fff",
          background: "linear-gradient(120deg, #075862 0%, #0B7A87 45%, #23A9B6 100%)",
          "&::before, &::after": {
            content: '""',
            position: "absolute",
            borderRadius: "50%",
            background: "rgba(255,255,255,.08)",
          },
          "&::before": { width: 340, height: 340, right: -80, top: -140 },
          "&::after": { width: 220, height: 220, right: 140, bottom: -120 },
        }}
      >
        <Stack direction={{ xs: "column", md: "row" }} spacing={4} sx={{ alignItems: { md: "center" }, justifyContent: "space-between", position: "relative", zIndex: 1 }}>
          <Box sx={{ maxWidth: 560 }}>
            <Typography variant="h2" component="h2" sx={{ color: "inherit" }}>
              Ready for a healthier, brighter smile?
            </Typography>
            <Typography sx={{ mt: 1.5, opacity: 0.88, fontSize: "1.1rem" }}>
              Book online in under a minute. We&apos;ll call to confirm your visit.
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ flexShrink: 0 }}>
            <Button
              href="/appointment"
              size="large"
              variant="contained"
              startIcon={<HugeiconsIcon icon={Calendar03Icon} size={20} />}
              sx={{ bgcolor: "#fff", color: "#075862", "&:hover": { bgcolor: "#E8F6F7" } }}
            >
              Book appointment
            </Button>
            <Button
              href={`tel:${clinic.phoneIntl}`}
              size="large"
              variant="outlined"
              startIcon={<HugeiconsIcon icon={Call02Icon} size={20} />}
              sx={{ color: "#fff", borderColor: "rgba(255,255,255,.5)", "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,.08)" } }}
            >
              {clinic.phone}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Container>
  );
}
