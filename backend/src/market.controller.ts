import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Patch, Post, Query } from "@nestjs/common";
import { MarketStoreService } from "./market.service";

@Controller("api/v1")
export class MarketController {
  constructor(private readonly market: MarketStoreService) {}

  @Get("health")
  health() {
    return { status: "ok", service: "agrimarket" };
  }

  @Get("listings")
  getListings(@Query("q") q = "") {
    return this.market.listListings(q);
  }

  @Post("listings")
  createListing(@Body() body: {
    farmerName: string;
    commodity: string;
    variety: string;
    qualityGrade: string;
    quantityKg: number;
    askingPriceUsd: number;
    harvestLot: string;
    location: string;
  }) {
    if (!body.commodity || body.quantityKg <= 0 || body.askingPriceUsd <= 0) {
      throw new BadRequestException("Invalid listing payload");
    }
    return this.market.createListing(body);
  }

  @Get("offers")
  getOffers() {
    return this.market.listOffers();
  }

  @Post("offers")
  createOffer(@Body() body: { listingId: number; buyerName: string; offeredPriceUsd: number; quantityKg: number }) {
    try {
      return this.market.createOffer(Number(body.listingId), body.buyerName, Number(body.offeredPriceUsd), Number(body.quantityKg));
    } catch (err) {
      throw new BadRequestException(err instanceof Error ? err.message : "Invalid offer");
    }
  }

  @Post("offers/:id/accept")
  acceptOffer(@Param("id") id: string, @Body() body: { transporterName?: string; warehouseHub?: string }) {
    try {
      return this.market.acceptOffer(Number(id), body.transporterName || "AgriHaul Logistics", body.warehouseHub || "Regional Silo A");
    } catch (err) {
      throw new NotFoundException(err instanceof Error ? err.message : "Offer not found");
    }
  }

  @Get("orders")
  getOrders() {
    return this.market.listOrders();
  }

  @Patch("orders/:id/dispatch")
  updateDispatch(@Param("id") id: string, @Body() body: { dispatchStatus: "scheduled" | "in_transit" | "delivered" }) {
    try {
      return this.market.updateDispatch(Number(id), body.dispatchStatus);
    } catch (err) {
      throw new NotFoundException(err instanceof Error ? err.message : "Order not found");
    }
  }

  @Post("orders/:id/dispute")
  raiseDispute(@Param("id") id: string, @Body() body: { notes: string }) {
    try {
      return this.market.raiseDispute(Number(id), body.notes || "Quality discrepancy reported");
    } catch (err) {
      throw new NotFoundException(err instanceof Error ? err.message : "Order not found");
    }
  }
}
