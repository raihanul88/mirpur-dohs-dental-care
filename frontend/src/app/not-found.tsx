import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { DentalBrokenToothIcon } from "@hugeicons/core-free-icons";

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 16 }, textAlign: "center" }}>
      <Stack spacing={2} sx={{ alignItems: "center" }}>
        <Stack sx={{ color: "primary.main" }}>
          <HugeiconsIcon icon={DentalBrokenToothIcon} size={72} strokeWidth={1.3} />
        </Stack>
        <Typography variant="h2" component="h1">Page not found</Typography>
        <Typography color="text.secondary">The page you&apos;re looking for doesn&apos;t exist or has moved.</Typography>
        <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
          <Button href="/" variant="contained">Go home</Button>
          <Button href="/services" variant="outlined">Our services</Button>
        </Stack>
      </Stack>
    </Container>
  );
}
