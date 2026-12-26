import * as fs from "node:fs";
import * as path from "node:path";

export interface ListingItem {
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

export interface OfferItem {
  id: number;
  listingId: number;
  buyerName: string;
  offeredPriceUsd: number;
  quantityKg: number;
  status: "pending" | "accepted" | "rejected";
}

export interface OrderItem {
  id: number;
  offerId: number;
  commodity: string;
  totalUsd: number;
  paymentStatus: "escrow_pending" | "escrow_funded" | "released";
  dispatchStatus: "scheduled" | "in_transit" | "delivered";
  transporterName: string;
  warehouseHub: string;
  disputeStatus: "none" | "open" | "resolved";
  disputeNotes: string;
}

export interface MarketSnapshot {
  listings: ListingItem[];
  offers: OfferItem[];
  orders: OrderItem[];
  nextId: number;
}

export const DEFAULT_LISTINGS: ListingItem[] = [
  {
    id: 1,
    farmerName: "North Valley Cooperative",
    commodity: "Hard Red Wheat",
    variety: "Patwin 515",
    qualityGrade: "A",
    quantityKg: 25000,
    askingPriceUsd: 0.34,
    harvestLot: "LOT-2026-W01",
    location: "Sacramento Valley",
    status: "open",
  },
  {
    id: 2,
    farmerName: "Delta Rice Growers",
    commodity: "Jasmine Rice",
    variety: "Khao Dawk Mali",
    qualityGrade: "A",
    quantityKg: 18000,
    askingPriceUsd: 0.72,
    harvestLot: "LOT-2026-R04",
    location: "Stockton Delta",
    status: "open",
  },
];

export function loadMarketState(filePath: string): MarketSnapshot | null {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw) as MarketSnapshot;
    if (!Array.isArray(parsed.listings) || !Array.isArray(parsed.offers) || !Array.isArray(parsed.orders)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveMarketState(filePath: string, snapshot: MarketSnapshot): void {
  if (!filePath) return;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(snapshot, null, 2), "utf-8");
  fs.renameSync(tmp, filePath);
}
