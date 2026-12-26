export const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8105/api/v1";

export interface Listing {
  id: number;
  farmerName: string;
  commodity: string;
  variety: string;
  qualityGrade: string;
  quantityKg: number;
  askingPriceUsd: number;
  harvestLot: string;
  location: string;
  status: string;
}

export interface Offer {
  id: number;
  listingId: number;
  buyerName: string;
  offeredPriceUsd: number;
  quantityKg: number;
  status: string;
}

export interface Order {
  id: number;
  commodity: string;
  totalUsd: number;
  paymentStatus: string;
  dispatchStatus: string;
  transporterName: string;
  warehouseHub: string;
  disputeStatus: string;
  disputeNotes: string;
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = body && typeof body === "object" && "message" in body ? String(body.message) : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body as T;
}
