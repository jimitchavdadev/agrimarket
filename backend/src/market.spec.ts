import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { MarketController } from "./market.controller";
import { MarketStoreService } from "./market.service";

describe("AgriMarket MarketStoreService & Controller", () => {
  it("completes listing -> offer -> escrow order -> dispatch -> payment release", () => {
    const store = new MarketStoreService();
    const ctrl = new MarketController(store);
    expect(ctrl.health()).toEqual({ status: "ok", service: "agrimarket" });

    const created = ctrl.createListing({
      farmerName: "Sierra Orchards",
      commodity: "Almonds",
      variety: "Nonpareil",
      qualityGrade: "A",
      quantityKg: 4000,
      askingPriceUsd: 4.5,
      harvestLot: "LOT-ALM-01",
      location: "Fresno",
    });
    expect(ctrl.getListings("almonds")).toHaveLength(1);

    const offer = ctrl.createOffer({
      listingId: created.id,
      buyerName: "Pacific Mills",
      offeredPriceUsd: 4.4,
      quantityKg: 1000,
    });
    expect(offer.status).toBe("pending");

    const order = ctrl.acceptOffer(String(offer.id), { transporterName: "AgriHaul", warehouseHub: "Silo B" });
    expect(order.paymentStatus).toBe("escrow_funded");
    expect(order.totalUsd).toBe(4400);

    // Double-accept must throw ConflictException
    expect(() => ctrl.acceptOffer(String(offer.id), {})).toThrow("Offer is already processed");

    const transit = ctrl.updateDispatch(String(order.id), { dispatchStatus: "in_transit" });
    expect(transit.dispatchStatus).toBe("in_transit");
    expect(transit.paymentStatus).toBe("escrow_funded");

    const delivered = ctrl.updateDispatch(String(order.id), { dispatchStatus: "delivered" });
    expect(delivered.paymentStatus).toBe("released");
  });

  it("prevents overselling, NaN bypasses, invalid dispatch status, and holds escrow on dispute", () => {
    const store = new MarketStoreService();
    const ctrl = new MarketController(store);

    expect(() =>
      ctrl.createOffer({ listingId: 1, buyerName: "Buyer", offeredPriceUsd: 0.3, quantityKg: Number.NaN }),
    ).toThrow();
    expect(() =>
      ctrl.createListing({ commodity: "Corn", quantityKg: Number.NaN, askingPriceUsd: 0.5 }),
    ).toThrow();

    const o1 = store.createOffer(2, "Buyer A", 0.7, 12000);
    const o2 = store.createOffer(2, "Buyer B", 0.71, 10000);
    store.acceptOffer(o1.id, "AgriHaul", "Hub 1");
    expect(() => store.acceptOffer(o2.id, "AgriHaul", "Hub 1")).toThrow(
      "Insufficient remaining stock for this offer",
    );

    const ord = store.listOrders()[0];
    expect(() => store.updateDispatch(ord.id, "bad_status" as never)).toThrow("Invalid dispatchStatus");

    const disputed = ctrl.raiseDispute(String(ord.id), { notes: "Moisture above 14%" });
    expect(disputed.disputeStatus).toBe("open");
    const delivered = store.updateDispatch(ord.id, "delivered");
    expect(delivered.paymentStatus).toBe("escrow_funded");
  });

  it("persists state to AGRIMARKET_STATE_FILE across service restarts", () => {
    const stateFile = path.join(os.tmpdir(), `agrimarket-test-${Date.now()}.json`);
    process.env.AGRIMARKET_STATE_FILE = stateFile;
    try {
      const s1 = new MarketStoreService();
      const offer = s1.createOffer(1, "Reload Buyer", 0.34, 500);
      const s2 = new MarketStoreService();
      expect(s2.listOffers().some((o) => o.id === offer.id)).toBe(true);
    } finally {
      delete process.env.AGRIMARKET_STATE_FILE;
      if (fs.existsSync(stateFile)) fs.unlinkSync(stateFile);
    }
  });
});
