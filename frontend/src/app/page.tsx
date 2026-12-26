"use client";

import { useCallback, useEffect, useState } from "react";
import { ListingForm } from "../components/ListingForm";
import { type Listing, type Offer, type Order, apiJson } from "../lib/api";

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState("");
  const [buyerName, setBuyerName] = useState("Pacific Grain Mills");
  const [offerQty, setOfferQty] = useState("2000");
  const [offerPrice, setOfferPrice] = useState("");
  const [disputeNote, setDisputeNote] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const refresh = useCallback(async (q = query) => {
    try {
      const [l, o, ord] = await Promise.all([
        apiJson<Listing[]>(`/listings?q=${encodeURIComponent(q)}`),
        apiJson<Offer[]>("/offers"),
        apiJson<Order[]>("/orders"),
      ]);
      setListings(l);
      setOffers(o);
      setOrders(ord);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load market data");
    }
  }, [query]);

  useEffect(() => {
    void refresh("");
  }, [refresh]);

  async function runAction(fn: () => Promise<void>, successText: string) {
    setError("");
    setStatusMsg("");
    setBusy(true);
    try {
      await fn();
      setStatusMsg(successText);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="am-shell">
      <header className="am-header">
        <strong>AgriMarket</strong>
        <span>Produce Exchange · Offers · Escrow · Dispatch · Disputes</span>
      </header>

      {error && <div role="alert" className="am-alert">{error}</div>}
      {statusMsg && <div role="status" className="am-status">{statusMsg}</div>}

      <section className="am-toolbar">
        <div className="am-field" style={{ flex: 2 }}>
          <label htmlFor="am-search">Search Listings</label>
          <input id="am-search" className="am-input" placeholder="Commodity, grade, or location..." value={query} onChange={(e) => { setQuery(e.target.value); void refresh(e.target.value); }} />
        </div>
        <div className="am-field">
          <label htmlFor="am-buyer">Buyer Name</label>
          <input id="am-buyer" className="am-input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
        </div>
        <div className="am-field">
          <label htmlFor="am-offer-qty">Offer Qty (kg)</label>
          <input id="am-offer-qty" className="am-input" type="number" value={offerQty} onChange={(e) => setOfferQty(e.target.value)} />
        </div>
        <div className="am-field">
          <label htmlFor="am-offer-price">Offer Price ($/kg, optional)</label>
          <input id="am-offer-price" className="am-input" type="number" step="0.01" placeholder="Asking price" value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)} />
        </div>
      </section>

      <ListingForm
        busy={busy}
        onError={(m) => setError(m)}
        onCreated={async (name) => {
          setError("");
          setStatusMsg(`Published listing for ${name}`);
          await refresh();
        }}
      />

      {listings.length === 0 ? (
        <p style={{ color: "#57534e" }}>No matching listings found.</p>
      ) : (
        <section className="am-cards">
          {listings.map((l) => (
            <article key={l.id} className="am-card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong>{l.commodity} ({l.variety})</strong>
                <span>Grade {l.qualityGrade} · {l.status}</span>
              </div>
              <p style={{ color: "#57534e", fontSize: 13 }}>{l.farmerName} · {l.location} · {l.harvestLot}</p>
              <p><strong>{l.quantityKg.toLocaleString()} kg</strong> @ ${l.askingPriceUsd}/kg</p>
              <button
                type="button"
                disabled={busy || l.status !== "open"}
                className="am-btn"
                onClick={() =>
                  void runAction(
                    () =>
                      apiJson("/offers", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          listingId: l.id,
                          buyerName,
                          offeredPriceUsd: offerPrice ? Number(offerPrice) : l.askingPriceUsd,
                          quantityKg: Number(offerQty),
                        }),
                      }),
                    `Submitted offer on ${l.commodity}`,
                  )
                }
              >
                Submit Offer
              </button>
            </article>
          ))}
        </section>
      )}

      <section className="am-panels">
        <div className="am-card">
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Active Offers ({offers.length})</h2>
          {offers.length === 0 && <p style={{ color: "#57534e" }}>No offers yet.</p>}
          {offers.map((o) => (
            <div key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #f5f5f4" }}>
              <span>{o.buyerName} · {o.quantityKg} kg @ ${o.offeredPriceUsd} ({o.status})</span>
              {o.status === "pending" && (
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" disabled={busy} className="am-btn-sec" onClick={() => void runAction(() => apiJson(`/offers/${o.id}/accept`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transporterName: "AgriHaul Logistics", warehouseHub: "Regional Silo A" }) }), `Accepted offer #${o.id}`)}>Accept</button>
                  <button type="button" disabled={busy} className="am-btn-sec" onClick={() => void runAction(() => apiJson(`/offers/${o.id}/reject`, { method: "POST" }), `Rejected offer #${o.id}`)}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="am-card">
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Confirmed Orders &amp; Dispatch ({orders.length})</h2>
          {orders.length === 0 && <p style={{ color: "#57534e" }}>No confirmed orders yet.</p>}
          {orders.map((ord) => (
            <div key={ord.id} style={{ padding: "8px 0", borderBottom: "1px solid #f5f5f4", display: "grid", gap: 6 }}>
              <div><strong>{ord.commodity}</strong> · ${ord.totalUsd} · {ord.paymentStatus} · {ord.dispatchStatus}</div>
              <div style={{ fontSize: 12, color: "#57534e" }}>{ord.transporterName} → {ord.warehouseHub} · Dispute: {ord.disputeStatus} {ord.disputeNotes ? `(${ord.disputeNotes})` : ""}</div>
              {ord.dispatchStatus !== "delivered" && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {ord.dispatchStatus === "scheduled" && (
                    <button type="button" disabled={busy} className="am-btn-sec" onClick={() => void runAction(() => apiJson(`/orders/${ord.id}/dispatch`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dispatchStatus: "in_transit" }) }), `Order #${ord.id} marked in_transit`)}>Mark In Transit</button>
                  )}
                  <button type="button" disabled={busy} className="am-btn-sec" onClick={() => void runAction(() => apiJson(`/orders/${ord.id}/dispatch`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dispatchStatus: "delivered" }) }), `Order #${ord.id} delivered`)}>Mark Delivered</button>
                  {ord.disputeStatus === "none" && (
                    <>
                      <input aria-label={`Dispute notes for order ${ord.id}`} placeholder="Dispute reason..." className="am-input" style={{ maxWidth: 160, padding: "4px 8px" }} value={disputeNote[ord.id] || ""} onChange={(e) => setDisputeNote((p) => ({ ...p, [ord.id]: e.target.value }))} />
                      <button type="button" disabled={busy} className="am-btn-sec" onClick={() => void runAction(() => apiJson(`/orders/${ord.id}/dispute`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notes: disputeNote[ord.id] || "" }) }), `Dispute raised on order #${ord.id}`)}>Raise Dispute</button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
