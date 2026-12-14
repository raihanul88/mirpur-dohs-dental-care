"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import { useColorScheme } from "@mui/material/styles";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Call02Icon,
  Cancel01Icon,
  Menu01Icon,
  Moon02Icon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import type { Clinic } from "@/lib/types";
import Logo from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/#why-us", label: "Why us" },
  { href: "/contact", label: "Contact" },
];

function ColorModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  const resolved = mode === "system" ? systemMode : mode;
  if (!resolved) return <Box sx={{ width: 40 }} />; // avoid hydration flash
  const isDark = resolved === "dark";
  return (
    <Tooltip title={isDark ? "Light mode" : "Dark mode"}>
      <IconButton onClick={() => setMode(isDark ? "light" : "dark")} aria-label="Toggle colour mode">
        <HugeiconsIcon icon={isDark ? Sun03Icon : Moon02Icon} size={20} />
      </IconButton>
    </Tooltip>
  );
}

export default function Header({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 8 });

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <AppBar
      position="sticky"
      sx={{
        backdropFilter: "saturate(180%) blur(14px)",
        backgroundColor: scrolled ? "rgba(var(--mui-palette-background-defaultChannel) / 0.82)" : "transparent",
        borderBottom: "1px solid",
        borderColor: scrolled ? "divider" : "transparent",
        transition: "background-color .2s, border-color .2s",
        color: "text.primary",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 76 }, gap: 2 }}>
          <Logo />
          <Box sx={{ flexGrow: 1 }} />

          <Stack direction="row" spacing={0.5} sx={{ display: { xs: "none", md: "flex" } }} component="nav">
            {NAV.map((n) => (
              <Button
                key={n.href}
                href={n.href}
                color="inherit"
                sx={{
                  fontWeight: isActive(n.href) ? 700 : 500,
                  color: isActive(n.href) ? "primary.main" : "text.secondary",
                  "&:hover": { color: "text.primary", bgcolor: "action.hover" },
                }}
              >
                {n.label}
              </Button>
            ))}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <ColorModeToggle />
            <Button
              href={`tel:${clinic.phoneIntl}`}
              variant="outlined"
              startIcon={<HugeiconsIcon icon={Call02Icon} size={18} />}
              sx={{ display: { xs: "none", lg: "inline-flex" } }}
            >
              {clinic.phone}
            </Button>
            <Button
              href="/appointment"
              variant="contained"
              startIcon={<HugeiconsIcon icon={Calendar03Icon} size={18} />}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              Book appointment
            </Button>
            <IconButton onClick={() => setOpen(true)} sx={{ display: { md: "none" } }} aria-label="Open menu">
              <HugeiconsIcon icon={Menu01Icon} size={22} />
            </IconButton>
          </Stack>
        </Toolbar>
      </Container>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: "min(86vw, 340px)" } } }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", p: 2 }}>
          <Logo compact />
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu">
            <HugeiconsIcon icon={Cancel01Icon} size={22} />
          </IconButton>
        </Stack>
        <Divider />
        <List sx={{ px: 1 }}>
          {NAV.map((n) => (
            <ListItemButton key={n.href} href={n.href} onClick={() => setOpen(false)} selected={isActive(n.href)} sx={{ borderRadius: 2 }}>
              <ListItemText primary={n.label} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
            </ListItemButton>
          ))}
        </List>
        <Stack spacing={1.5} sx={{ p: 2, mt: "auto" }}>
          <Button href="/appointment" onClick={() => setOpen(false)} variant="contained" size="large" startIcon={<HugeiconsIcon icon={Calendar03Icon} size={18} />}>
            Book appointment
          </Button>
          <Button href={`tel:${clinic.phoneIntl}`} variant="outlined" size="large" startIcon={<HugeiconsIcon icon={Call02Icon} size={18} />}>
            Call {clinic.phone}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
            {clinic.hoursNote}
          </Typography>
        </Stack>
      </Drawer>
    </AppBar>
  );
}
