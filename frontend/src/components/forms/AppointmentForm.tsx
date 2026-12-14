"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, CheckmarkCircle02Icon, Clock01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import type { Appointment, Clinic, Service } from "@/lib/types";
import { api, ApiError } from "@/lib/client";
import { whatsappLink } from "@/lib/clinic";

type SlotsResponse = { slots: string[]; today: string; maxDays: number };

const DAYS_SHOWN = 14;

/** "2026-11-29" + n days, computed in UTC so local timezone can't shift the date. */
function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function dayLabel(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }),
    day: d.getUTCDate(),
    month: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    long: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }),
  };
}

function slotMinutes(slot: string): number {
  const [time, ampm] = slot.split(" ");
  const [h, m] = time.split(":").map(Number);
  return ((h % 12) + (ampm === "PM" ? 12 : 0)) * 60 + m;
}

function dhakaMinutesNow(): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  return Number(parts.find((p) => p.type === "hour")?.value) * 60 + Number(parts.find((p) => p.type === "minute")?.value);
}

const emptyForm = { name: "", phone: "", email: "", serviceId: "", message: "" };

export default function AppointmentForm({ services, clinic }: { services: Service[]; clinic: Clinic }) {
  const params = useSearchParams();
  const preselect = services.find((s) => s.slug === params.get("service"));

  const [form, setForm] = useState({ ...emptyForm, serviceId: preselect ? String(preselect.id) : "" });
  const [slotsData, setSlotsData] = useState<SlotsResponse | null>(null);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState<Appointment | null>(null);

  useEffect(() => {
    api<SlotsResponse>("/api/slots")
      .then((d) => {
        setSlotsData(d);
        setDate(d.today);
      })
      .catch((e: ApiError) => setFormError(e.message));
  }, []);

  const dates = useMemo(() => (slotsData ? Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(slotsData.today, i)) : []), [slotsData]);

  const isPast = (s: string) => !!slotsData && date === slotsData.today && slotMinutes(s) <= dhakaMinutesNow();
  const morning = slotsData?.slots.filter((s) => slotMinutes(s) < 14 * 60) ?? [];
  const evening = slotsData?.slots.filter((s) => slotMinutes(s) >= 14 * 60) ?? [];

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    const local: Record<string, string> = {};
    if (form.name.trim().length < 2) local.name = "Please enter your full name.";
    if (!form.phone.trim()) local.phone = "We need a phone number to confirm your visit.";
    if (!date) local.preferredDate = "Choose a date.";
    if (!slot) local.preferredSlot = "Choose a time.";
    if (Object.keys(local).length) {
      setErrors(local);
      return;
    }
    setSubmitting(true);
    try {
      const appt = await api<Appointment>("/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          serviceId: form.serviceId ? Number(form.serviceId) : null,
          preferredDate: date,
          preferredSlot: slot,
          message: form.message,
        }),
      });
      setBooked(appt);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const ae = err as ApiError;
      setErrors(ae.fields ?? {});
      setFormError(ae.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    const svc = services.find((s) => s.id === booked.serviceId);
    return (
      <Card sx={{ p: { xs: 3, md: 5 }, textAlign: "center" }}>
        <Box sx={{ color: "success.main", display: "flex", justifyContent: "center" }}>
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={64} strokeWidth={1.4} />
        </Box>
        <Typography variant="h3" component="h2" sx={{ mt: 2 }}>Request received!</Typography>
        <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 480, mx: "auto" }}>
          Thank you, {booked.name.split(" ")[0]}. We&apos;ll call you on <b>{booked.phone}</b> shortly to confirm your appointment.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ justifyContent: "center", my: 3 }}>
          <Chip icon={<HugeiconsIcon icon={Calendar03Icon} size={16} />} label={dayLabel(booked.preferredDate).long} />
          <Chip icon={<HugeiconsIcon icon={Clock01Icon} size={16} />} label={booked.preferredSlot} />
          {svc && <Chip label={svc.name} color="primary" variant="outlined" />}
        </Stack>
        <Typography variant="body2" color="text.secondary">Reference #{booked.id}</Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "center", mt: 3 }}>
          <Button href="/" variant="outlined">Back to home</Button>
          <Button
            href={whatsappLink(clinic, `Hello! I just booked appointment #${booked.id} for ${booked.preferredDate} at ${booked.preferredSlot}.`)}
            target="_blank"
            rel="noopener"
            variant="contained"
            startIcon={<HugeiconsIcon icon={WhatsappIcon} size={18} />}
          >
            Message us on WhatsApp
          </Button>
        </Stack>
      </Card>
    );
  }

  return (
    <Card component="form" noValidate onSubmit={onSubmit} sx={{ p: { xs: 2.5, sm: 3, md: 5 } }}>
      <Stack spacing={4}>
        {formError && <Alert severity="error">{formError}</Alert>}

        {/* Step 1: date & time */}
        <Box>
          <Typography variant="h5" component="h2" gutterBottom>1. Pick a date &amp; time</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            All times are Dhaka time. We&apos;ll confirm by phone.
          </Typography>

          {!slotsData ? (
            <Stack direction="row" spacing={1}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" width={68} height={78} sx={{ borderRadius: 3 }} />
              ))}
            </Stack>
          ) : (
            <>
              <Box
                role="radiogroup"
                aria-label="Appointment date"
                sx={{ display: "flex", gap: 1, overflowX: "auto", pb: 1, mx: { xs: -2.5, sm: 0 }, px: { xs: 2.5, sm: 0 }, scrollSnapType: "x mandatory", "&::-webkit-scrollbar": { height: 6 } }}
              >
                {dates.map((d, i) => {
                  const l = dayLabel(d);
                  const sel = d === date;
                  return (
                    <Box
                      key={d}
                      component="button"
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      onClick={() => {
                        setDate(d);
                        setSlot("");
                        setErrors((er) => ({ ...er, preferredDate: "" }));
                      }}
                      sx={{
                        flex: "0 0 auto",
                        width: 68,
                        py: 1.25,
                        borderRadius: 3,
                        cursor: "pointer",
                        scrollSnapAlign: "start",
                        font: "inherit",
                        border: "1px solid",
                        borderColor: sel ? "primary.main" : "divider",
                        bgcolor: sel ? "primary.main" : "background.paper",
                        color: sel ? "primary.contrastText" : "text.primary",
                        transition: "all .15s",
                        "&:hover": { borderColor: "primary.main" },
                        "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
                      }}
                    >
                      <Typography component="span" sx={{ display: "block", fontSize: ".75rem", fontWeight: 600, opacity: 0.8 }}>
                        {i === 0 ? "Today" : i === 1 ? "Tmrw" : l.weekday}
                      </Typography>
                      <Typography component="span" sx={{ display: "block", fontSize: "1.35rem", fontWeight: 800, lineHeight: 1.2 }}>{l.day}</Typography>
                      <Typography component="span" sx={{ display: "block", fontSize: ".75rem", opacity: 0.8 }}>{l.month}</Typography>
                    </Box>
                  );
                })}
              </Box>
              {errors.preferredDate && <Typography color="error" variant="body2" sx={{ mt: 1 }}>{errors.preferredDate}</Typography>}

              {[{ label: "Morning", list: morning }, { label: "Evening", list: evening }].map((group) => (
                <Box key={group.label} sx={{ mt: 2.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>{group.label}</Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {group.list.map((s) => {
                      const past = isPast(s);
                      return (
                        <Chip
                          key={s}
                          label={s}
                          clickable={!past}
                          disabled={past}
                          color={slot === s ? "primary" : "default"}
                          variant={slot === s ? "filled" : "outlined"}
                          onClick={() => {
                            setSlot(s);
                            setErrors((er) => ({ ...er, preferredSlot: "" }));
                          }}
                          sx={{ minWidth: 92, height: 38, borderRadius: 2.5 }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              ))}
              {date === slotsData.today && evening.length > 0 && evening.every(isPast) && (
                <Alert severity="info" sx={{ mt: 2 }}>No more times today — please pick another date.</Alert>
              )}
              {errors.preferredSlot && <Typography color="error" variant="body2" sx={{ mt: 1 }}>{errors.preferredSlot}</Typography>}
            </>
          )}
        </Box>

        {/* Step 2: details */}
        <Box>
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>2. Your details</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Full name" required value={form.name} onChange={set("name")} error={!!errors.name} helperText={errors.name} autoComplete="name" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Mobile number"
                required
                value={form.phone}
                onChange={set("phone")}
                error={!!errors.phone}
                helperText={errors.phone || "e.g. 01712345678"}
                autoComplete="tel"
                slotProps={{ htmlInput: { inputMode: "tel" } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Email (optional)" type="email" value={form.email} onChange={set("email")} error={!!errors.email} helperText={errors.email} autoComplete="email" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Treatment (optional)" value={form.serviceId} onChange={set("serviceId")} error={!!errors.serviceId} helperText={errors.serviceId}>
                <MenuItem value="">Not sure yet / general check-up</MenuItem>
                {services.map((s) => (
                  <MenuItem key={s.id} value={String(s.id)}>{s.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={12}>
              <TextField
                label="Anything we should know? (optional)"
                multiline
                minRows={3}
                value={form.message}
                onChange={set("message")}
                error={!!errors.message}
                helperText={errors.message || "Pain, sensitivity, previous treatment…"}
              />
            </Grid>
          </Grid>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
          <Typography variant="body2" color="text.secondary">
            {date && slot ? (
              <>
                Selected: <b>{dayLabel(date).long}</b> at <b>{slot}</b>
              </>
            ) : (
              "Select a date and time above."
            )}
          </Typography>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting || !slotsData}
            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <HugeiconsIcon icon={Calendar03Icon} size={20} />}
          >
            {submitting ? "Sending…" : "Request appointment"}
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
