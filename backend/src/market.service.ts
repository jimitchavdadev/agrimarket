import { Injectable } from "@nestjs/common";
import { trace } from "@opentelemetry/api";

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

@Injectable()
export class MarketStoreService {
  private readonly tracer = trace.getTracer("agrimarket-api");
  private listings: ListingItem[] = [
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
  private offers: OfferItem[] = [];
  private orders: OrderItem[] = [];
  private nextId = 10;

  listListings(query = ""): ListingItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.listings;
    return this.listings.filter(
      (l) =>
        l.commodity.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.qualityGrade.toLowerCase() === q
    );
  }

  createListing(input: Omit<ListingItem, "id" | "status">): ListingItem {
    const item: ListingItem = { ...input, id: ++this.nextId, status: "open" };
    this.listings.unshift(item);
    return item;
  }

  createOffer(listingId: number, buyerName: string, offeredPriceUsd: number, quantityKg: number): OfferItem {
    const listing = this.listings.find((l) => l.id === listingId);
    if (!listing) throw new Error("Listing not found");
    if (quantityKg <= 0 || quantityKg > listing.quantityKg) {
      throw new Error("Offer quantity exceeds available stock");
    }
    const offer: OfferItem = {
      id: ++this.nextId,
      listingId,
      buyerName,
      offeredPriceUsd,
      quantityKg,
      status: "pending",
    };
    this.offers.unshift(offer);
    return offer;
  }

  acceptOffer(offerId: number, transporterName: string, warehouseHub: string): OrderItem {
    return this.tracer.startActiveSpan("acceptOffer", (span) => {
      try {
        const offer = this.offers.find((o) => o.id === offerId);
        if (!offer) throw new Error("Offer not found");
        const listing = this.listings.find((l) => l.id === offer.listingId);
        if (!listing) throw new Error("Listing not found");

        offer.status = "accepted";
        listing.quantityKg = Math.max(0, listing.quantityKg - offer.quantityKg);
        if (listing.quantityKg === 0) listing.status = "allocated";

        const order: OrderItem = {
          id: ++this.nextId,
          offerId: offer.id,
          commodity: listing.commodity,
          totalUsd: Number((offer.offeredPriceUsd * offer.quantityKg).toFixed(2)),
          paymentStatus: "escrow_funded",
          dispatchStatus: "scheduled",
          transporterName,
          warehouseHub,
          disputeStatus: "none",
          disputeNotes: "",
        };
        this.orders.unshift(order);
        return order;
      } finally {
        span.end();
      }
    });
  }

  listOffers(): OfferItem[] {
    return this.offers;
  }

  listOrders(): OrderItem[] {
    return this.orders;
  }

  updateDispatch(orderId: number, dispatchStatus: OrderItem["dispatchStatus"]): OrderItem {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");
    order.dispatchStatus = dispatchStatus;
    if (dispatchStatus === "delivered" && order.disputeStatus === "none") {
      order.paymentStatus = "released";
    }
    return order;
  }

  raiseDispute(orderId: number, notes: string): OrderItem {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");
    order.disputeStatus = "open";
    order.disputeNotes = notes;
    return order;
  }
}
