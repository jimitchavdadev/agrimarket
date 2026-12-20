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
  app.enableCors();
  const port = Number(process.env.API_PORT || 8105);
  await app.listen(port);
}
bootstrap();
