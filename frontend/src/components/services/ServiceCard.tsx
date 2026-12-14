import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { Service } from "@/lib/types";
import { serviceIcon } from "@/lib/icons";
import IconBadge from "@/components/ui/IconBadge";

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <Card
      sx={{
        height: "100%",
        transition: "transform .2s ease, box-shadow .2s ease, border-color .2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: "rgba(var(--mui-palette-primary-mainChannel) / 0.4)",
          boxShadow: "0 18px 40px -24px rgba(var(--mui-palette-primary-mainChannel) / 0.55)",
        },
        "&:hover .arrow": { transform: "translateX(4px)" },
      }}
    >
      <CardActionArea href={`/services/${service.slug}`} sx={{ height: "100%", p: 3, alignItems: "flex-start" }}>
        <Stack spacing={2} sx={{ height: "100%" }}>
          <IconBadge icon={serviceIcon(service.icon)} />
          <Typography variant="h5" component="h3">
            {service.name}
          </Typography>
          <Typography color="text.secondary" sx={{ flexGrow: 1 }}>
            {service.shortDescription}
          </Typography>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", color: "primary.main", fontWeight: 700 }}>
            <Typography component="span" sx={{ fontWeight: 700, fontSize: ".95rem" }}>
              Learn more
            </Typography>
            <Stack className="arrow" sx={{ transition: "transform .2s" }}>
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </Stack>
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  );
}
