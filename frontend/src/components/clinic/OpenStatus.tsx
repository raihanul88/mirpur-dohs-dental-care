"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import type { HoursSession } from "@/lib/types";
import { to12h } from "@/lib/clinic";

function dhakaMinutesNow(): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

function status(hours: HoursSession[]) {
  const now = dhakaMinutesNow();
  const open = hours.find((s) => now >= toMin(s.open) && now < toMin(s.close));
  if (open) return { open: true, label: `Open now · until ${to12h(open.close)}` };
  const next = hours.find((s) => now < toMin(s.open)) ?? hours[0];
  return { open: false, label: `Closed · opens ${to12h(next.open)}${now >= toMin(hours[hours.length - 1].close) ? " tomorrow" : ""}` };
}

/** Live open/closed indicator in Dhaka time. Renders after mount to avoid hydration mismatch. */
export default function OpenStatus({ hours, size = "medium" }: { hours: HoursSession[]; size?: "small" | "medium" }) {
  const [st, setSt] = useState<ReturnType<typeof status> | null>(null);
  useEffect(() => {
    const tick = () => setSt(status(hours));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [hours]);

  if (!st) return <Chip size={size} label="Open every day" variant="outlined" />;
  return (
    <Chip
      size={size}
      variant="outlined"
      label={st.label}
      icon={
        <Box
          component="span"
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            ml: "10px !important",
            bgcolor: st.open ? "success.main" : "warning.main",
            boxShadow: st.open ? "0 0 0 4px rgba(var(--mui-palette-success-mainChannel) / 0.18)" : "none",
          }}
        />
      }
      sx={{ bgcolor: "background.paper" }}
    />
  );
}
