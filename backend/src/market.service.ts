import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { trace } from "@opentelemetry/api";
import { DEFAULT_LISTINGS, type ListingItem, type OfferItem, type OrderItem, loadMarketState, saveMarketState } from "./market.persistence";

export type { ListingItem, OfferItem, OrderItem } from "./market.persistence";

const VALID_DISPATCH = new Set<OrderItem["dispatchStatus"]>(["scheduled", "in_transit", "delivered"]);

@Injectable()
export class MarketStoreService {
  private readonly tracer = trace.getTracer("agrimarket-api");
  private readonly stateFile = process.env.AGRIMARKET_STATE_FILE || "";
  private listings: ListingItem[];
  private offers: OfferItem[];
  private orders: OrderItem[];
  private nextId: number;

  constructor() {
    const loaded = loadMarketState(this.stateFile);
    if (loaded) {
      this.listings = loaded.listings;
      this.offers = loaded.offers;
      this.orders = loaded.orders;
      this.nextId = loaded.nextId;
      return;
    }
    this.listings = DEFAULT_LISTINGS.map((item) => ({ ...item }));
    this.offers = [];
    this.orders = [];
    this.nextId = 10;
    this.persist();
  }

  private persist(): void {
    saveMarketState(this.stateFile, {
      listings: this.listings,
      offers: this.offers,
      orders: this.orders,
      nextId: this.nextId,
    });
  }

  listListings(query = ""): ListingItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.listings;
    return this.listings.filter(
      (l) =>
        l.commodity.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.qualityGrade.toLowerCase() === q,
    );
  }

  createListing(input: Omit<ListingItem, "id" | "status">): ListingItem {
    const farmerName = String(input.farmerName || "").trim();
    const commodity = String(input.commodity || "").trim();
    const variety = String(input.variety || "").trim();
    const qualityGrade = String(input.qualityGrade || "").trim();
    const harvestLot = String(input.harvestLot || "").trim();
    const location = String(input.location || "").trim();
    const quantityKg = Number(input.quantityKg);
    const askingPriceUsd = Number(input.askingPriceUsd);
    if (!farmerName || !commodity || !variety || !qualityGrade || !harvestLot || !location) {
      throw new BadRequestException("All listing text fields are required");
    }
    if (!Number.isFinite(quantityKg) || quantityKg <= 0 || !Number.isFinite(askingPriceUsd) || askingPriceUsd <= 0) {
      throw new BadRequestException("quantityKg and askingPriceUsd must be positive numbers");
    }
    const item: ListingItem = {
      id: ++this.nextId,
      farmerName,
      commodity,
      variety,
      qualityGrade,
      quantityKg,
      askingPriceUsd,
      harvestLot,
      location,
      status: "open",
    };
    this.listings.unshift(item);
    this.persist();
    return item;
  }

  createOffer(listingId: number, buyerName: string, offeredPriceUsd: number, quantityKg: number): OfferItem {
    const cleanBuyer = String(buyerName || "").trim();
    if (!Number.isFinite(listingId) || !cleanBuyer) {
      throw new BadRequestException("listingId and buyerName are required");
    }
    if (!Number.isFinite(offeredPriceUsd) || offeredPriceUsd <= 0 || !Number.isFinite(quantityKg) || quantityKg <= 0) {
      throw new BadRequestException("offeredPriceUsd and quantityKg must be positive numbers");
    }
    const listing = this.listings.find((l) => l.id === listingId);
    if (!listing) throw new NotFoundException("Listing not found");
    if (listing.status !== "open") throw new ConflictException("Listing is no longer open");
    if (quantityKg > listing.quantityKg) {
      throw new BadRequestException("Offer quantity exceeds available stock");
    }
    const offer: OfferItem = {
      id: ++this.nextId,
      listingId,
      buyerName: cleanBuyer,
      offeredPriceUsd,
      quantityKg,
      status: "pending",
    };
    this.offers.unshift(offer);
    this.persist();
    return offer;
  }

  acceptOffer(offerId: number, transporterName: string, warehouseHub: string): OrderItem {
    return this.tracer.startActiveSpan("acceptOffer", (span) => {
      try {
        const offer = this.offers.find((o) => o.id === offerId);
        if (!offer) throw new NotFoundException("Offer not found");
        if (offer.status !== "pending") throw new ConflictException("Offer is already processed");
        const listing = this.listings.find((l) => l.id === offer.listingId);
        if (!listing) throw new NotFoundException("Listing not found");
        if (listing.quantityKg < offer.quantityKg) {
          throw new ConflictException("Insufficient remaining stock for this offer");
        }
        offer.status = "accepted";
        listing.quantityKg = Number((listing.quantityKg - offer.quantityKg).toFixed(2));
        if (listing.quantityKg === 0) listing.status = "allocated";

        const order: OrderItem = {
          id: ++this.nextId,
          offerId: offer.id,
          commodity: listing.commodity,
          totalUsd: Number((offer.offeredPriceUsd * offer.quantityKg).toFixed(2)),
          paymentStatus: "escrow_funded",
          dispatchStatus: "scheduled",
          transporterName: String(transporterName || "AgriHaul Logistics").trim(),
          warehouseHub: String(warehouseHub || "Regional Silo A").trim(),
          disputeStatus: "none",
          disputeNotes: "",
        };
        this.orders.unshift(order);
        this.persist();
        return order;
      } finally {
        span.end();
      }
    });
  }

  rejectOffer(offerId: number): OfferItem {
    const offer = this.offers.find((o) => o.id === offerId);
    if (!offer) throw new NotFoundException("Offer not found");
    if (offer.status !== "pending") throw new ConflictException("Offer is already processed");
    offer.status = "rejected";
    this.persist();
    return offer;
  }

  listOffers(): OfferItem[] { return this.offers; }
  listOrders(): OrderItem[] { return this.orders; }

  updateDispatch(orderId: number, dispatchStatus: OrderItem["dispatchStatus"]): OrderItem {
    if (!VALID_DISPATCH.has(dispatchStatus)) {
      throw new BadRequestException("Invalid dispatchStatus");
    }
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new NotFoundException("Order not found");
    if (order.dispatchStatus === "delivered" && dispatchStatus !== "delivered") {
      throw new ConflictException("Delivered orders cannot revert dispatch status");
    }
    order.dispatchStatus = dispatchStatus;
    if (dispatchStatus === "delivered" && order.disputeStatus === "none") {
      order.paymentStatus = "released";
    }
    this.persist();
    return order;
  }

  raiseDispute(orderId: number, notes: string): OrderItem {
    const cleanNotes = String(notes || "").trim();
    if (!cleanNotes) throw new BadRequestException("Dispute notes are required");
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new NotFoundException("Order not found");
    if (order.paymentStatus === "released") {
      throw new ConflictException("Cannot raise dispute after escrow payment is released");
    }
    order.disputeStatus = "open";
    order.disputeNotes = cleanNotes;
    this.persist();
    return order;
  }
}
