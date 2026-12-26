import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { MarketStoreService, type OrderItem } from "./market.service";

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
  createListing(
    @Body()
    body: {
      farmerName?: string;
      commodity?: string;
      variety?: string;
      qualityGrade?: string;
      quantityKg?: number;
      askingPriceUsd?: number;
      harvestLot?: string;
      location?: string;
    },
  ) {
    if (!body || typeof body !== "object") {
      throw new BadRequestException("Invalid listing payload");
    }
    return this.market.createListing({
      farmerName: body.farmerName ?? "",
      commodity: body.commodity ?? "",
      variety: body.variety ?? "",
      qualityGrade: body.qualityGrade ?? "",
      quantityKg: Number(body.quantityKg),
      askingPriceUsd: Number(body.askingPriceUsd),
      harvestLot: body.harvestLot ?? "",
      location: body.location ?? "",
    });
  }

  @Get("offers")
  getOffers() {
    return this.market.listOffers();
  }

  @Post("offers")
  createOffer(
    @Body() body: { listingId?: number; buyerName?: string; offeredPriceUsd?: number; quantityKg?: number },
  ) {
    if (!body || typeof body !== "object") {
      throw new BadRequestException("Invalid offer payload");
    }
    return this.market.createOffer(
      Number(body.listingId),
      body.buyerName ?? "",
      Number(body.offeredPriceUsd),
      Number(body.quantityKg),
    );
  }

  @Post("offers/:id/accept")
  acceptOffer(@Param("id") id: string, @Body() body: { transporterName?: string; warehouseHub?: string } = {}) {
    return this.market.acceptOffer(
      Number(id),
      body?.transporterName || "AgriHaul Logistics",
      body?.warehouseHub || "Regional Silo A",
    );
  }

  @Post("offers/:id/reject")
  rejectOffer(@Param("id") id: string) {
    return this.market.rejectOffer(Number(id));
  }

  @Get("orders")
  getOrders() {
    return this.market.listOrders();
  }

  @Patch("orders/:id/dispatch")
  updateDispatch(@Param("id") id: string, @Body() body: { dispatchStatus?: OrderItem["dispatchStatus"] }) {
    if (!body || typeof body !== "object" || !body.dispatchStatus) {
      throw new BadRequestException("dispatchStatus is required");
    }
    return this.market.updateDispatch(Number(id), body.dispatchStatus);
  }

  @Post("orders/:id/dispute")
  raiseDispute(@Param("id") id: string, @Body() body: { notes?: string }) {
    if (!body || typeof body !== "object") {
      throw new BadRequestException("Dispute payload is required");
    }
    return this.market.raiseDispute(Number(id), body.notes ?? "");
  }
}
