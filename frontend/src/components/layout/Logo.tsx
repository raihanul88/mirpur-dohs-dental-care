"use client";

import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { DentalToothIcon } from "@hugeicons/core-free-icons";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" underline="none" color="inherit" sx={{ display: "flex", alignItems: "center", gap: 1.25 }} aria-label="Mirpur DOHS Oral and Dental Care — home">
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: "12px",
          display: "grid",
          placeItems: "center",
          color: "#fff",
          background: "linear-gradient(135deg, #0B7A87 0%, #2BB3C0 100%)",
          boxShadow: "0 6px 16px -6px rgba(11,122,135,.6)",
          flexShrink: 0,
        }}
      >
        <HugeiconsIcon icon={DentalToothIcon} size={22} strokeWidth={1.8} />
      </Box>
      <Box sx={{ lineHeight: 1.1 }}>
        <Typography component="span" sx={{ display: "block", fontWeight: 800, fontSize: "1.02rem", letterSpacing: "-0.01em" }}>
          Mirpur DOHS
        </Typography>
        {!compact && (
          <Typography component="span" sx={{ display: "block", fontSize: ".74rem", color: "text.secondary", fontWeight: 600 }}>
            Oral &amp; Dental Care
          </Typography>
        )}
      </Box>
    </Link>
  );
}
