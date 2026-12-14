import Box from "@mui/material/Box";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

export default function IconBadge({ icon, size = 52 }: { icon: IconSvgElement; size?: number }) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: "16px",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        color: "primary.main",
        bgcolor: "rgba(var(--mui-palette-primary-mainChannel) / 0.1)",
        border: "1px solid rgba(var(--mui-palette-primary-mainChannel) / 0.18)",
      }}
    >
      <HugeiconsIcon icon={icon} size={Math.round(size * 0.48)} strokeWidth={1.6} />
    </Box>
  );
}
