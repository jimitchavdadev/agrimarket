import "reflect-metadata";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { MarketController } from "./market.controller";
import { MarketStoreService } from "./market.service";

@Module({
  controllers: [MarketController],
  providers: [MarketStoreService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const originsRaw = process.env.CORS_ORIGINS || "http://localhost:5104,http://127.0.0.1:5104";
  app.enableCors({
    origin: originsRaw.split(",").map((s) => s.trim()).filter(Boolean),
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  });
  const port = Number(process.env.API_PORT || 8105);
  await app.listen(port);
}
bootstrap();
