"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8105/api/v1";

interface Listing {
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

interface Offer {
  id: number;
  listingId: number;
  buyerName: string;
  offeredPriceUsd: number;
  quantityKg: number;
  status: string;
}

interface Order {
  id: number;
  commodity: string;
  totalUsd: number;
  paymentStatus: string;
  dispatchStatus: string;
  transporterName: string;
  warehouseHub: string;
  disputeStatus: string;
}

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState("");
  const [buyerName, setBuyerName] = useState("Pacific Grain Mills");
  const [offerQty, setOfferQty] = useState("2000");

  async function refresh(q = query) {
    const [l, o, ord] = await Promise.all([
      fetch(`${API}/listings?q=${encodeURIComponent(q)}`).then((r) => r.json()),
      fetch(`${API}/offers`).then((r) => r.json()),
      fetch(`${API}/orders`).then((r) => r.json()),
    ]);
    setListings(l);
    setOffers(o);
    setOrders(ord);
  }

  useEffect(() => {
    refresh("");
  }, []);

  async function placeOffer(listing: Listing) {
    await fetch(`${API}/offers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: listing.id,
        buyerName,
        offeredPriceUsd: listing.askingPriceUsd,
        quantityKg: Number(offerQty),
      }),
    });
    await refresh();
  }

  async function acceptOffer(offerId: number) {
    await fetch(`${API}/offers/${offerId}/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transporterName: "AgriHaul Logistics", warehouseHub: "Regional Silo A" }),
    });
    await refresh();
  }

  async function markDelivered(orderId: number) {
    await fetch(`${API}/orders/${orderId}/dispatch`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dispatchStatus: "delivered" }),
    });
    await refresh();
  }

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: "1rem", display: "grid", gap: "1rem" }}>
      <header style={{ background: "#3f2e18", color: "#fff", padding: "1rem 1.25rem", borderRadius: 12, display: "flex", justifyContent: "space-between", flexWrap: "wrap" }}>
        <strong>AgriMarket</strong>
        <span>Produce Exchange · Offers · Escrow · Dispatch · Disputes</span>
      </header>

      <section style={{ display: "flex", gap: "0.5rem" }}>
        <input
          placeholder="Search commodity, grade, or location..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); refresh(e.target.value); }}
          style={{ flex: 1, padding: "0.55rem", borderRadius: 8, border: "1px solid #d6d3d1" }}
        />
        <input
          aria-label="Buyer name"
          value={buyerName}
          onChange={(e) => setBuyerName(e.target.value)}
          style={{ width: 200, padding: "0.55rem", borderRadius: 8, border: "1px solid #d6d3d1" }}
        />
        <input
          aria-label="Offer kg"
          type="number"
          value={offerQty}
          onChange={(e) => setOfferQty(e.target.value)}
          style={{ width: 120, padding: "0.55rem", borderRadius: 8, border: "1px solid #d6d3d1" }}
        />
      </section>

      <section style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        {listings.map((l) => (
          <article key={l.id} style={{ background: "#fff", border: "1px solid #e7e5e4", borderRadius: 12, padding: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{l.commodity} ({l.variety})</strong>
              <span>Grade {l.qualityGrade}</span>
            </div>
            <p style={{ color: "#57534e", fontSize: "0.9rem" }}>{l.farmerName} · {l.location} · {l.harvestLot}</p>
            <p><strong>{l.quantityKg.toLocaleString()} kg</strong> @ ${l.askingPriceUsd}/kg</p>
            <button type="button" onClick={() => placeOffer(l)} style={{ padding: "0.45rem 0.9rem", borderRadius: 8, border: 0, background: "#3f2e18", color: "#fff", cursor: "pointer" }}>
              Submit Offer
            </button>
          </article>
        ))}
      </section>

      <section style={{ display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr" }}>
        <div style={{ background: "#fff", border: "1px solid #e7e5e4", borderRadius: 12, padding: "1rem" }}>
          <h2 style={{ marginTop: 0 }}>Active Offers ({offers.length})</h2>
          {offers.map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", padding: "0.45rem 0", borderBottom: "1px solid #f5f5f4" }}>
              <span>{o.buyerName} · {o.quantityKg} kg @ ${o.offeredPriceUsd} ({o.status})</span>
              {o.status === "pending" ? <button type="button" onClick={() => acceptOffer(o.id)}>Accept</button> : null}
            </div>
          ))}
        </div>

        <div style={{ background: "#fff", border: "1px solid #e7e5e4", borderRadius: 12, padding: "1rem" }}>
          <h2 style={{ marginTop: 0 }}>Confirmed Orders & Dispatch ({orders.length})</h2>
          {orders.map((ord) => (
            <div key={ord.id} style={{ display: "flex", justifyContent: "space-between", padding: "0.45rem 0", borderBottom: "1px solid #f5f5f4" }}>
              <span>{ord.commodity} · ${ord.totalUsd} · {ord.paymentStatus} · {ord.dispatchStatus}</span>
              {ord.dispatchStatus !== "delivered" ? <button type="button" onClick={() => markDelivered(ord.id)}>Mark Delivered</button> : null}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
