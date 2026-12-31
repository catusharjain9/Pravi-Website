import { expect, test } from "@playwright/test";

const cases = [
  { name: "counts every calendar month touched on a late deposit", event: "deposit", due: "2026-08-25", deducted: "2026-08-25", deposited: "2026-10-10", expected: ["Late deposit months or parts: 3", "4,500.00"] },
  { name: "charges two months when the deposit is one day late", event: "deposit", due: "2026-08-31", deducted: "2026-08-31", deposited: "2026-09-08", expected: ["Late deposit months or parts: 2", "3,000.00"] },
  { name: "charges nothing when deposited by the 7th", event: "deposit", due: "2026-08-25", deducted: "2026-08-25", deposited: "2026-09-07", expected: ["Late deposit months or parts: 0", "deposited in time"] },
  { name: "uses 30 April for tax deducted in March", event: "deposit", due: "2027-03-10", deducted: "2027-03-10", deposited: "2027-04-30", expected: ["Late deposit months or parts: 0", "30 April 2027"] },
  { name: "counts March, April and May for March tax paid on 1 May", event: "deposit", due: "2027-03-10", deducted: "2027-03-10", deposited: "2027-05-01", expected: ["Late deposit months or parts: 3", "4,500.00"] },
  { name: "crosses the year end", event: "deduction", due: "2026-12-31", deducted: "2027-01-01", deposited: "", expected: ["Late deduction months or parts: 2", "2,000.00"] },
  { name: "adds late deduction and late deposit separately", event: "both", due: "2026-08-25", deducted: "2026-10-10", deposited: "2026-11-20", expected: ["Late deduction months or parts: 3", "Late deposit months or parts: 2", "Total estimated charges: ₹6,000.00"] },
  { name: "respects an entered due date", event: "deposit", due: "2026-08-25", deducted: "2026-08-25", deposited: "2026-09-25", override: "2026-09-30", expected: ["Late deposit months or parts: 0"] },
];

for (const item of cases) {
  test("TDS interest: " + item.name, async ({ page }) => {
    await page.goto("tax-calculators.html");
    await page.locator('[data-tab="tds"]').click();
    await page.locator("#tdsAmount").fill("100000");
    await page.locator("#tdsEvent").selectOption(item.event);
    await page.locator("#tdsDue").fill(item.due);
    await page.locator("#tdsDeducted").fill(item.deducted);
    if (item.deposited) await page.locator("#tdsDeposited").fill(item.deposited);
    if (item.override) await page.locator("#tdsDepositDue").fill(item.override);
    await page.locator("#calcTds").click();
    for (const text of item.expected) await expect(page.locator("#tdsResult")).toContainText(text);
  });
}
