import "server-only";
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { listJson, readJson, writeJson } from "./store";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export type FileRef = { path: string; name: string; size: number };

export type LeadStatus = "new" | "contacted" | "converted" | "closed";
export type Lead = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  shop: string;
  sells: string;
  product: string;
  notes: string;
  photos: FileRef[];
  status: LeadStatus;
  adminNote: string;
  clientId?: string;
};

export type Client = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  company: string;
  passwordHash: string;
  active: boolean;
  lastLoginAt?: string;
};

export type OrderStatus = "received" | "in_progress" | "delivered" | "revision" | "cancelled";
export type Order = {
  id: string;
  createdAt: string;
  updatedAt: string;
  clientId: string;
  clientName: string;
  title: string;
  product: string;
  size: string;
  quantity: number;
  notes: string;
  photos: FileRef[];
  deliverables: FileRef[];
  status: OrderStatus;
  history: { at: string; by: "client" | "admin"; text: string }[];
};

export const LEAD_STATUS: Record<LeadStatus, string> = { new: "New", contacted: "Contacted", converted: "Became a client", closed: "Closed" };
export const ORDER_STATUS: Record<OrderStatus, string> = {
  received: "Received",
  in_progress: "In progress",
  delivered: "Delivered",
  revision: "Revision requested",
  cancelled: "Cancelled",
};

// ---------- leads ----------
export const getLead = (id: string) => (safeId(id) ? readJson<Lead>(`leads/${id}.json`) : Promise.resolve(null));
export const saveLead = (l: Lead) => writeJson(`leads/${l.id}.json`, l);
export const listLeads = () => listJson<Lead>("leads/");

// ---------- clients ----------
export const getClient = (id: string) => (safeId(id) ? readJson<Client>(`clients/${id}.json`) : Promise.resolve(null));
export const saveClient = (c: Client) => writeJson(`clients/${c.id}.json`, c);
export const listClients = () => listJson<Client>("clients/");
export async function findClientByEmail(email: string) {
  const e = email.trim().toLowerCase();
  return (await listClients()).find((c) => c.email.toLowerCase() === e) ?? null;
}

// ---------- orders ----------
export const getOrder = (id: string) => (safeId(id) ? readJson<Order>(`orders/${id}.json`) : Promise.resolve(null));
export const saveOrder = (o: Order) => writeJson(`orders/${o.id}.json`, { ...o, updatedAt: new Date().toISOString() });
export const listOrders = () => listJson<Order>("orders/");
export async function listClientOrders(clientId: string) {
  return (await listOrders()).filter((o) => o.clientId === clientId);
}

// ---------- passwords ----------
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function checkPassword(pw: string, stored: string): Promise<boolean> {
  const [alg, s, k] = stored.split("$");
  if (alg !== "scrypt" || !s || !k) return false;
  const key = await scrypt(pw, Buffer.from(s, "base64"), 64);
  const want = Buffer.from(k, "base64");
  return key.length === want.length && timingSafeEqual(key, want);
}

export function safeId(id: string) {
  return /^[\w-]{6,64}$/.test(id);
}

export function cleanText(v: FormDataEntryValue | null, max = 2000): string {
  return String(v ?? "").trim().slice(0, max);
}

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 200;
}
