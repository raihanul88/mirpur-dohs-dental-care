"use client";

import { usePathname } from "next/navigation";
import Fab from "@mui/material/Fab";
import Tooltip from "@mui/material/Tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import type { Clinic } from "@/lib/types";
import { whatsappLink } from "@/lib/clinic";

export default function FloatingContact({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <Tooltip title="Chat on WhatsApp" placement="left">
      <Fab
        component="a"
        href={whatsappLink(clinic)}
        target="_blank"
        rel="noopener"
        aria-label="Chat with the clinic on WhatsApp"
        sx={{
          position: "fixed",
          right: { xs: 16, md: 28 },
          bottom: { xs: 16, md: 28 },
          bgcolor: "#25D366",
          color: "#fff",
          boxShadow: "0 12px 28px -10px rgba(37,211,102,.7)",
          "&:hover": { bgcolor: "#1EBE5A" },
          zIndex: 1200,
        }}
      >
        <HugeiconsIcon icon={WhatsappIcon} size={26} />
      </Fab>
    </Tooltip>
  );
}
