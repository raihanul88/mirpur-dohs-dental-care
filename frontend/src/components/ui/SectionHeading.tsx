import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
};

export default function SectionHeading({ eyebrow, title, subtitle, align = "center" }: Props) {
  const center = align === "center";
  return (
    <Stack spacing={1.5} sx={{ textAlign: align, alignItems: center ? "center" : "flex-start", mb: { xs: 4, md: 6 } }}>
      <Typography variant="overline" color="primary">
        {eyebrow}
      </Typography>
      <Typography variant="h2" component="h2" sx={{ maxWidth: 720 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 640 }}>
          {subtitle}
        </Typography>
      )}
    </Stack>
  );
}
