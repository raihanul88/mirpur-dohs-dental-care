// Server-side data access. Calls the Go API directly and caches results with
// Next.js Cache Components ("use cache"). If the API is unreachable the site
// still renders using fallbacks, and the cache refreshes on the next window.
import { cacheLife } from "next/cache";
import type { Clinic, Service } from "./types";
import { clinicFallback } from "./clinic";

const BASE = process.env.BACKEND_URL ?? "http://localhost:8090";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getClinic(): Promise<Clinic> {
  "use cache";
  cacheLife("hours");
  try {
    return await get<Clinic>("/api/clinic");
  } catch {
    return clinicFallback;
  }
}

export async function getServices(featured = false): Promise<Service[]> {
  "use cache";
  cacheLife("minutes");
  try {
    return await get<Service[]>(`/api/services${featured ? "?featured=true" : ""}`);
  } catch {
    return [];
  }
}

export async function getService(slug: string): Promise<Service | null> {
  "use cache";
  cacheLife("minutes");
  try {
    return await get<Service>(`/api/services/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export async function getYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
