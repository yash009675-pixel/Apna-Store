const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");
const pagesWithObsoleteAiScript = [
  "about.html",
  "admin-logistics.html",
  "admin-orders.html",
  "admin-product.html",
  "admin-products.html",
  "coupon-center.html",
  "inventory-center.html",
  "order-detail.html",
  "order-success.html",
  "return-management.html",
  "return-request.html",
];

test("HTML pages do not load the removed apna-ai.js widget", () => {
  for (const page of pagesWithObsoleteAiScript) {
    const source = fs.readFileSync(path.join(root, page), "utf8");
    assert.doesNotMatch(source, /<script\b[^>]*\bsrc=["'][^"']*apna-ai\.js(?:\?[^"']*)?["'][^>]*>/i, page);
  }
});

test("public API filters products using the active lifecycle status", () => {
  const source = fs.readFileSync(
    path.join(root, "supabase", "functions", "apna-public-api-v1", "index.ts"),
    "utf8",
  );
  assert.match(source, /\.eq\(["']status["'],\s*["']active["']\)/);
  assert.doesNotMatch(source, /\.eq\(["']status["'],\s*["']approved["']\)/);
});

test("independent AI features still call the supported assistant function", () => {
  const callers = [
    "support-center.js",
    "visual-search.js",
    "phase31-ai-listing.js",
  ];
  for (const file of callers) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.match(source, /apna-ai-assistant/, file);
  }
});
