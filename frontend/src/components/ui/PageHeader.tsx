import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

type Crumb = { href?: string; label: string };

export default function PageHeader({ title, subtitle, crumbs = [] }: { title: ReactNode; subtitle?: ReactNode; crumbs?: Crumb[] }) {
  return (
    <Box
      component="section"
      sx={{
        mt: { xs: -8, md: -9.5 },
        pt: { xs: 14, md: 17 },
        pb: { xs: 5, md: 7 },
        background: "radial-gradient(800px 360px at 80% 0%, rgba(var(--mui-palette-primary-mainChannel) / 0.14), transparent 65%)",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        {crumbs.length > 0 && (
          <Breadcrumbs sx={{ mb: 2, fontSize: ".9rem" }}>
            <Link href="/" color="text.secondary">Home</Link>
            {crumbs.map((c) =>
              c.href ? (
                <Link key={c.label} href={c.href} color="text.secondary">{c.label}</Link>
              ) : (
                <Typography key={c.label} color="text.primary" sx={{ fontSize: "inherit", fontWeight: 600 }}>{c.label}</Typography>
              ),
            )}
          </Breadcrumbs>
        )}
        <Typography variant="h1" sx={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)" }}>{title}</Typography>
        {subtitle && (
          <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 640 }}>{subtitle}</Typography>
        )}
      </Container>
    </Box>
  );
}
