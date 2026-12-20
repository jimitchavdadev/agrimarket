import { describe, expect, it } from "vitest";
import { MarketStoreService } from "./market.service";

describe("AgriMarket MarketStoreService", () => {
  it("completes listing -> offer -> escrow order -> dispatch -> payment release", () => {
    const store = new MarketStoreService();
    const offer = store.createOffer(1, "Pacific Mills", 0.33, 5000);
    expect(offer.status).toBe("pending");

    const order = store.acceptOffer(offer.id, "AgriHaul", "Silo B");
    expect(order.paymentStatus).toBe("escrow_funded");
    expect(order.totalUsd).toBe(1650);

    const delivered = store.updateDispatch(order.id, "delivered");
    expect(delivered.paymentStatus).toBe("released");
  });

  it("rejects over-quantity offer and logs dispute", () => {
    const store = new MarketStoreService();
    expect(() => store.createOffer(1, "Buyer", 0.3, 999999)).toThrow();
    const offer = store.createOffer(2, "Buyer", 0.7, 1000);
    const order = store.acceptOffer(offer.id, "AgriHaul", "Hub 1");
    const disputed = store.raiseDispute(order.id, "Moisture above 14%");
    expect(disputed.disputeStatus).toBe("open");
  });
});
