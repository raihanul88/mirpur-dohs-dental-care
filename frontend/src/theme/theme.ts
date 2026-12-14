"use client";

import { createTheme } from "@mui/material/styles";
import LinkBehavior from "./LinkBehavior";

const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#0B7A87", light: "#3BA7B2", dark: "#075862", contrastText: "#FFFFFF" },
        secondary: { main: "#13304A", contrastText: "#FFFFFF" },
        success: { main: "#16A34A" },
        warning: { main: "#F59E0B" },
        background: { default: "#F6F9FA", paper: "#FFFFFF" },
        text: { primary: "#0F2333", secondary: "#4F6575" },
        divider: "rgba(15, 35, 51, 0.09)",
      },
    },
    dark: {
      palette: {
        primary: { main: "#4CC9D4", light: "#7FDDE4", dark: "#1E9AA6", contrastText: "#04232A" },
        secondary: { main: "#A9C6DE", contrastText: "#0B1A26" },
        success: { main: "#4ADE80" },
        warning: { main: "#FBBF24" },
        background: { default: "#0A1418", paper: "#101E24" },
        text: { primary: "#E6F1F4", secondary: "#9AB1BB" },
        divider: "rgba(230, 241, 244, 0.10)",
      },
    },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "var(--font-jakarta), system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    h1: { fontWeight: 800, fontSize: "clamp(2.25rem, 5vw, 3.75rem)", lineHeight: 1.08, letterSpacing: "-0.03em" },
    h2: { fontWeight: 800, fontSize: "clamp(1.75rem, 3.5vw, 2.6rem)", lineHeight: 1.15, letterSpacing: "-0.02em" },
    h3: { fontWeight: 700, fontSize: "clamp(1.4rem, 2.5vw, 1.9rem)", lineHeight: 1.2, letterSpacing: "-0.01em" },
    h4: { fontWeight: 700, fontSize: "1.35rem" },
    h5: { fontWeight: 700, fontSize: "1.15rem" },
    h6: { fontWeight: 700, fontSize: "1rem" },
    subtitle1: { fontSize: "1.125rem", lineHeight: 1.65 },
    body1: { lineHeight: 1.7 },
    overline: { fontWeight: 700, letterSpacing: "0.14em" },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButtonBase: { defaultProps: { LinkComponent: LinkBehavior } },
    MuiLink: { defaultProps: { component: LinkBehavior, underline: "hover" } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 20 },
        sizeLarge: { paddingBlock: 12, paddingInline: 28, fontSize: "1rem" },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 22,
          border: `1px solid ${theme.vars.palette.divider}`,
          backgroundImage: "none",
        }),
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiAppBar: { defaultProps: { elevation: 0, color: "transparent" } },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
});

export default theme;
