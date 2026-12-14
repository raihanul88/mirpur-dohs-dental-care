"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  LockPasswordIcon,
  Logout01Icon,
  Message01Icon,
  Refresh01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type { Appointment, AppointmentStatus, ContactMessage } from "@/lib/types";
import { api, ApiError } from "@/lib/client";
import IconBadge from "@/components/ui/IconBadge";

type Stats = { total: number; pending: number; confirmed: number; today: number };
const STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed", "cancelled"];
const STATUS_COLOR: Record<AppointmentStatus, "warning" | "primary" | "success" | "default"> = {
  pending: "warning",
  confirmed: "primary",
  completed: "success",
  cancelled: "default",
};
const TOKEN_KEY = "mdoadc-admin-token";

// Session-scoped token store, read through useSyncExternalStore so the server
// render (null) and the client render agree without a setState-in-effect.
const tokenListeners = new Set<() => void>();
let memoryToken = "";
const tokenStore = {
  get: (): string => {
    try {
      return sessionStorage.getItem(TOKEN_KEY) ?? memoryToken;
    } catch {
      return memoryToken;
    }
  },
  set: (v: string) => {
    memoryToken = v;
    try {
      if (v) sessionStorage.setItem(TOKEN_KEY, v);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
    tokenListeners.forEach((l) => l());
  },
  subscribe: (l: () => void) => {
    tokenListeners.add(l);
    return () => tokenListeners.delete(l);
  },
};

function useToken(): string | null {
  return useSyncExternalStore(tokenStore.subscribe, tokenStore.get, () => null);
}

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

function Login({ onLogin }: { onLogin: (t: string) => void }) {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api<Stats>("/api/admin/stats", { token });
      onLogin(token);
    } catch (err) {
      setError((err as ApiError).status === 401 ? "Invalid access token." : (err as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 8, md: 14 } }}>
      <Card component="form" onSubmit={submit} sx={{ p: 4 }}>
        <Stack spacing={2.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <IconBadge icon={LockPasswordIcon} size={56} />
          <Typography variant="h4" component="h1">Clinic dashboard</Typography>
          <Typography variant="body2" color="text.secondary">Enter the admin access token to manage appointments and messages.</Typography>
          {error && <Alert severity="error" sx={{ width: "100%" }}>{error}</Alert>}
          <TextField label="Access token" type="password" value={token} onChange={(e) => setToken(e.target.value)} autoFocus autoComplete="current-password" />
          <Button type="submit" variant="contained" size="large" fullWidth disabled={!token || busy}>
            {busy ? "Checking…" : "Sign in"}
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}

function StatCard({ icon, label, value }: { icon: IconSvgElement; label: string; value: number | string }) {
  return (
    <Card sx={{ p: 2.5 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <IconBadge icon={icon} size={46} />
        <Box>
          <Typography variant="h4" component="p" sx={{ lineHeight: 1.1 }}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
        </Box>
      </Stack>
    </Card>
  );
}

export default function AdminPage() {
  const token = useToken();
  const [tab, setTab] = useState(0);
  const [filter, setFilter] = useState<AppointmentStatus | "all">("all");
  const [stats, setStats] = useState<Stats | null>(null);
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");

  const logout = useCallback(() => tokenStore.set(""), []);
  const load = () => setReloadKey((k) => k + 1);

  const requestKey = `${filter}|${reloadKey}`;
  const loading = !!token && loadedKey !== requestKey;

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const qs = filter === "all" ? "" : `?status=${filter}`;
    Promise.all([
      api<Stats>("/api/admin/stats", { token }),
      api<{ items: Appointment[]; total: number }>(`/api/admin/appointments${qs}`, { token }),
      api<ContactMessage[]>("/api/admin/messages", { token }),
    ])
      .then(([s, a, m]) => {
        if (cancelled) return;
        setStats(s);
        setAppts(a.items);
        setMessages(m);
        setError("");
      })
      .catch((err: ApiError) => {
        if (cancelled) return;
        if (err.status === 401) logout();
        else setError(err.message);
      })
      .finally(() => !cancelled && setLoadedKey(requestKey));
    return () => {
      cancelled = true;
    };
  }, [token, filter, requestKey, logout]);

  async function updateStatus(id: number, status: AppointmentStatus) {
    if (!token) return;
    setAppts((list) => list.map((a) => (a.id === id ? { ...a, status } : a)));
    try {
      await api(`/api/admin/appointments/${id}`, { method: "PATCH", token, body: JSON.stringify({ status }) });
      api<Stats>("/api/admin/stats", { token }).then(setStats).catch(() => {});
    } catch (err) {
      setError((err as ApiError).message);
      load();
    }
  }

  async function markRead(id: number) {
    if (!token) return;
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
    await api(`/api/admin/messages/${id}/read`, { method: "PATCH", token }).catch(() => load());
  }

  if (token === null) return <LinearProgress />;
  if (!token) return <Login onLogin={tokenStore.set} />;

  const unread = messages.filter((m) => !m.isRead).length;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 3, gap: 2, flexWrap: "wrap" }}>
        <Box>
          <Typography variant="h3" component="h1">Dashboard</Typography>
          <Typography color="text.secondary">Appointment requests and patient messages</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh">
            <IconButton onClick={load} aria-label="Refresh"><HugeiconsIcon icon={Refresh01Icon} size={20} /></IconButton>
          </Tooltip>
          <Button onClick={logout} startIcon={<HugeiconsIcon icon={Logout01Icon} size={18} />}>Sign out</Button>
        </Stack>
      </Stack>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 3 }}><StatCard icon={Calendar03Icon} label="Total requests" value={stats?.total ?? "–"} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><StatCard icon={Clock01Icon} label="Awaiting confirmation" value={stats?.pending ?? "–"} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><StatCard icon={CheckmarkCircle02Icon} label="Confirmed" value={stats?.confirmed ?? "–"} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><StatCard icon={Tick02Icon} label="Booked for today" value={stats?.today ?? "–"} /></Grid>
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, borderBottom: "1px solid", borderColor: "divider" }}>
          <Tab label="Appointments" icon={<HugeiconsIcon icon={Calendar03Icon} size={18} />} iconPosition="start" />
          <Tab
            label={<Badge color="primary" badgeContent={unread} sx={{ "& .MuiBadge-badge": { right: -14 } }}>Messages</Badge>}
            icon={<HugeiconsIcon icon={Message01Icon} size={18} />}
            iconPosition="start"
          />
        </Tabs>
        {loading && <LinearProgress />}

        {tab === 0 && (
          <>
            <Box sx={{ p: 2, overflowX: "auto" }}>
              <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, v) => v && setFilter(v)}>
                {(["all", ...STATUSES] as const).map((s) => (
                  <ToggleButton key={s} value={s} sx={{ textTransform: "capitalize", px: 2 }}>{s}</ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
            <TableContainer>
              <Table size="small" sx={{ minWidth: 820 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>When</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Treatment</TableCell>
                    <TableCell>Note</TableCell>
                    <TableCell>Requested</TableCell>
                    <TableCell width={160}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {appts.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={6} sx={{ textAlign: "center", py: 6, color: "text.secondary" }}>No appointments yet.</TableCell>
                    </TableRow>
                  )}
                  {appts.map((a) => (
                    <TableRow key={a.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{fmtDate(a.preferredDate)}</Typography>
                        <Typography variant="caption" color="text.secondary">{a.preferredSlot}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{a.name}</Typography>
                        <Typography variant="caption" component="a" href={`tel:${a.phone}`} sx={{ color: "primary.main" }}>{a.phone}</Typography>
                        {a.email && <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{a.email}</Typography>}
                      </TableCell>
                      <TableCell>{a.serviceName || <Typography variant="caption" color="text.secondary">General</Typography>}</TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                          {a.message || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell><Typography variant="caption" color="text.secondary">{fmtDateTime(a.createdAt)}</Typography></TableCell>
                      <TableCell>
                        <Select
                          size="small"
                          fullWidth
                          value={a.status}
                          onChange={(e) => updateStatus(a.id, e.target.value as AppointmentStatus)}
                          renderValue={(v) => <Chip size="small" label={v} color={STATUS_COLOR[v]} sx={{ textTransform: "capitalize" }} />}
                          sx={{ "& .MuiSelect-select": { py: 0.75 } }}
                        >
                          {STATUSES.map((s) => (
                            <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>{s}</MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        {tab === 1 && (
          <Stack divider={<Box sx={{ borderTop: "1px solid", borderColor: "divider" }} />}>
            {messages.length === 0 && !loading && (
              <Typography color="text.secondary" sx={{ textAlign: "center", py: 6 }}>No messages yet.</Typography>
            )}
            {messages.map((m) => (
              <Box key={m.id} sx={{ p: 2.5, bgcolor: m.isRead ? "transparent" : "rgba(var(--mui-palette-primary-mainChannel) / 0.04)" }}>
                <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", gap: 1 }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>
                      {m.name} {!m.isRead && <Chip size="small" label="New" color="primary" sx={{ ml: 1 }} />}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {[m.phone, m.email].filter(Boolean).join(" · ")} · {fmtDateTime(m.createdAt)}
                    </Typography>
                  </Box>
                  {!m.isRead && <Button size="small" onClick={() => markRead(m.id)}>Mark as read</Button>}
                </Stack>
                {m.subject && <Typography sx={{ fontWeight: 600, mt: 1 }}>{m.subject}</Typography>}
                <Typography color="text.secondary" sx={{ mt: 0.5, whiteSpace: "pre-wrap" }}>{m.message}</Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Card>
    </Container>
  );
}
