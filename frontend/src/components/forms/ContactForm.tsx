"use client";

import { useState, type FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon } from "@hugeicons/react";
import { Sent02Icon } from "@hugeicons/core-free-icons";
import { api, ApiError } from "@/lib/client";

const empty = { name: "", phone: "", email: "", subject: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [sending, setSending] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSending(true);
    try {
      await api("/api/contact", { method: "POST", body: JSON.stringify(form) });
      setForm(empty);
      setErrors({});
      setStatus({ type: "success", msg: "Thanks! Your message has been sent. We'll get back to you soon." });
    } catch (err) {
      const ae = err as ApiError;
      setErrors(ae.fields ?? {});
      setStatus({ type: "error", msg: ae.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <Card component="form" noValidate onSubmit={onSubmit} sx={{ p: { xs: 2.5, sm: 3, md: 4 } }}>
      <Typography variant="h4" component="h2" gutterBottom>Send us a message</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Questions about a treatment or cost? We usually reply the same day.</Typography>
      <Stack spacing={2}>
        {status && <Alert severity={status.type}>{status.msg}</Alert>}
        <Grid container spacing={2}>
          <Grid size={12}>
            <TextField label="Your name" required value={form.name} onChange={set("name")} error={!!errors.name} helperText={errors.name} autoComplete="name" />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField label="Mobile number" value={form.phone} onChange={set("phone")} error={!!errors.phone} helperText={errors.phone} autoComplete="tel" slotProps={{ htmlInput: { inputMode: "tel" } }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField label="Email" type="email" value={form.email} onChange={set("email")} error={!!errors.email} helperText={errors.email} autoComplete="email" />
          </Grid>
          <Grid size={12}>
            <TextField label="Subject" value={form.subject} onChange={set("subject")} error={!!errors.subject} helperText={errors.subject} />
          </Grid>
          <Grid size={12}>
            <TextField label="Message" required multiline minRows={5} value={form.message} onChange={set("message")} error={!!errors.message} helperText={errors.message} />
          </Grid>
        </Grid>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={sending}
          startIcon={sending ? <CircularProgress size={18} color="inherit" /> : <HugeiconsIcon icon={Sent02Icon} size={20} />}
          sx={{ alignSelf: "flex-start" }}
        >
          {sending ? "Sending…" : "Send message"}
        </Button>
      </Stack>
    </Card>
  );
}
