import { test, expect } from "@playwright/test";

test("browser OCR extracts a known English test phrase from an image", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("ocr-tools.html", { waitUntil: "domcontentloaded" });
  const imageDataUrl = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 420;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#111111";
    context.font = "bold 112px Arial";
    context.textBaseline = "middle";
    context.fillText("PRAVI OCR TEST 12345", 70, 210);
    return canvas.toDataURL("image/png");
  });
  const imageBuffer = Buffer.from(imageDataUrl.split(",")[1], "base64");
  await page.locator("#ocr-files").setInputFiles({
    name: "pravi-ocr-test.png",
    mimeType: "image/png",
    buffer: imageBuffer
  });
  await expect(page.locator("#ocr-run")).toBeEnabled();
  await page.locator("#ocr-run").click();
  await expect(page.locator("#ocr-results")).toBeVisible({ timeout: 150000 });
  await expect(page.locator("#ocr-detail-text")).toContainText(/PRAVI\s+OCR\s+TEST\s+12345/i, { timeout: 30000 });
});
