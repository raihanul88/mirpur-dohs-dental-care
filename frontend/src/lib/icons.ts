import type { IconSvgElement } from "@hugeicons/react";
import {
  Baby01Icon,
  CrownIcon,
  DentalBracesIcon,
  DentalBrokenToothIcon,
  DentalCareIcon,
  DentalToothIcon,
  HeartCheckIcon,
  ShieldCheckIcon,
  SmileIcon,
  SmilePlusIcon,
  SparklesIcon,
  StethoscopeIcon,
} from "@hugeicons/core-free-icons";

// Maps the backend's service.icon key to a Hugeicons glyph.
const serviceIcons: Record<string, IconSvgElement> = {
  stethoscope: StethoscopeIcon,
  sparkles: SparklesIcon,
  tooth: DentalToothIcon,
  crown: CrownIcon,
  implant: DentalCareIcon,
  braces: DentalBracesIcon,
  shield: ShieldCheckIcon,
  extraction: DentalBrokenToothIcon,
  smile: SmileIcon,
  baby: Baby01Icon,
  denture: SmilePlusIcon,
  heart: HeartCheckIcon,
};

export const serviceIcon = (key: string): IconSvgElement => serviceIcons[key] ?? DentalToothIcon;
