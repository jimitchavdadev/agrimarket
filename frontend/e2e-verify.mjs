import { chromium } from "/home/zoro/Roger/Projects/All-Stack/Agriculture/harvestpredict/frontend/node_modules/playwright/index.mjs";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || "/usr/bin/chromium";
const browser = await chromium.launch({ executablePath, headless: true, args: ["--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

const consoleErrors = [];
const pageErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => pageErrors.push(e.message));

await page.goto("http://127.0.0.1:5104", { waitUntil: "networkidle" });
await page.getByText("Hard Red Wheat (Patwin 515)").waitFor();

// Publish a new listing via UI
await page.getByLabel("Commodity").fill("Organic Oats");
await page.getByRole("button", { name: "Publish Listing" }).click();
await page.getByText("Published listing for Organic Oats").waitFor();
await page.getByText("Organic Oats (Nonpareil)").waitFor();

// Filter to Organic Oats and submit a custom-price offer
await page.getByLabel("Search Listings").fill("Oats");
await page.getByLabel("Offer Qty (kg)").fill("1000");
await page.getByLabel("Offer Price ($/kg, optional)").fill("1.20");
await page.getByRole("button", { name: "Submit Offer" }).first().click();
await page.getByText("Submitted offer on Organic Oats").waitFor();

// Accept offer -> Order created
await page.getByRole("button", { name: "Accept" }).first().click();
await page.getByText("escrow_funded").first().waitFor();

// Mark in transit then delivered -> payment released
await page.getByRole("button", { name: "Mark In Transit" }).first().click();
await page.getByText("in_transit").first().waitFor();
await page.getByRole("button", { name: "Mark Delivered" }).first().click();
await page.getByText("released").first().waitFor();

// Reload and verify backend persistence
await page.reload({ waitUntil: "networkidle" });
await page.getByText("Organic Oats (Nonpareil)").waitFor();
await page.getByText("released").first().waitFor();
await page.screenshot({ path: "../test-results/agrimarket-desktop.png", fullPage: true });

// Error check: invalid offer quantity exceeding stock
await page.getByLabel("Offer Qty (kg)").fill("9999999");
await page.getByRole("button", { name: "Submit Offer" }).first().click();
await page.getByRole("alert").waitFor();

// Responsive checks
await page.setViewportSize({ width: 768, height: 1024 });
if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) {
  throw new Error("Tablet overflow detected");
}
await page.setViewportSize({ width: 375, height: 812 });
await page.screenshot({ path: "../test-results/agrimarket-mobile.png", fullPage: true });
if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) {
  throw new Error("Mobile overflow detected");
}

await browser.close();
if (pageErrors.length > 0) throw new Error(`Page errors: ${pageErrors.join("; ")}`);
const unexpected = consoleErrors.filter((e) => !e.includes("400"));
if (unexpected.length > 0) throw new Error(`Console errors: ${unexpected.join("; ")}`);
console.log("AgriMarket E2E PASSED");
