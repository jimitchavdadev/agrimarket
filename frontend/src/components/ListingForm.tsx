"use client";

import { useState } from "react";
import { apiJson } from "../lib/api";

interface Props {
  busy: boolean;
  onCreated: (commodity: string) => Promise<void>;
  onError: (msg: string) => void;
}

export function ListingForm({ busy, onCreated, onError }: Props) {
  const [farmerName, setFarmerName] = useState("Sierra Ridge Farms");
  const [commodity, setCommodity] = useState("");
  const [variety, setVariety] = useState("Nonpareil");
  const [qualityGrade, setQualityGrade] = useState("A");
  const [quantityKg, setQuantityKg] = useState("5000");
  const [askingPriceUsd, setAskingPriceUsd] = useState("1.25");
  const [harvestLot, setHarvestLot] = useState("LOT-2026-09");
  const [location, setLocation] = useState("Fresno, CA");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiJson("/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmerName,
          commodity,
          variety,
          qualityGrade,
          quantityKg: Number(quantityKg),
          askingPriceUsd: Number(askingPriceUsd),
          harvestLot,
          location,
        }),
      });
      const createdName = commodity;
      setCommodity("");
      await onCreated(createdName);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to create listing");
    }
  }

  return (
    <form className="am-card" onSubmit={handleSubmit}>
      <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>Publish New Commodity Listing</h2>
      <div className="am-cards" style={{ gap: 10 }}>
        <div className="am-field"><label htmlFor="am-farmer">Farmer / Co-op</label><input id="am-farmer" className="am-input" value={farmerName} onChange={(e) => setFarmerName(e.target.value)} /></div>
        <div className="am-field"><label htmlFor="am-comm">Commodity</label><input id="am-comm" className="am-input" value={commodity} onChange={(e) => setCommodity(e.target.value)} placeholder="Organic Oats" /></div>
        <div className="am-field"><label htmlFor="am-var">Variety</label><input id="am-var" className="am-input" value={variety} onChange={(e) => setVariety(e.target.value)} /></div>
        <div className="am-field"><label htmlFor="am-grade">Grade</label><input id="am-grade" className="am-input" value={qualityGrade} onChange={(e) => setQualityGrade(e.target.value)} /></div>
        <div className="am-field"><label htmlFor="am-qty">Quantity (kg)</label><input id="am-qty" type="number" className="am-input" value={quantityKg} onChange={(e) => setQuantityKg(e.target.value)} /></div>
        <div className="am-field"><label htmlFor="am-price">Asking Price ($/kg)</label><input id="am-price" type="number" step="0.01" className="am-input" value={askingPriceUsd} onChange={(e) => setAskingPriceUsd(e.target.value)} /></div>
        <div className="am-field"><label htmlFor="am-lot">Harvest Lot</label><input id="am-lot" className="am-input" value={harvestLot} onChange={(e) => setHarvestLot(e.target.value)} /></div>
        <div className="am-field"><label htmlFor="am-loc">Location</label><input id="am-loc" className="am-input" value={location} onChange={(e) => setLocation(e.target.value)} /></div>
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="submit" disabled={busy} className="am-btn">Publish Listing</button>
      </div>
    </form>
  );
}
