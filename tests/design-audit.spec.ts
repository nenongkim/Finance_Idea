import { test, expect } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  test(`디자인 감사 신청 화면 ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await page
      .getByRole("button", { name: "지원 씨 사례 체험", exact: true })
      .click();
    const capture = async (name: string) => {
      await page.screenshot({
        path: `screenshots/audit-${name}-${width}.png`,
        fullPage: true,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const overflow = await page
        .locator(".workspace")
        .evaluate((root) =>
          [
            ...root.querySelectorAll(
              "strong, b, small, p, button, input, select",
            ),
          ]
            .filter(
              (el) =>
                el.getBoundingClientRect().width > 0 &&
                el.scrollWidth > el.clientWidth + 2 &&
                !["INPUT", "SELECT"].includes(el.tagName),
            )
            .map((el) => ({
              text: el.textContent,
              width: el.clientWidth,
              content: el.scrollWidth,
            })),
        );
      expect(overflow).toEqual([]);
    };
    await capture("application");
    await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
    await capture("support");
    await page
      .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
      .click();
    await page.getByRole("button", { name: "남은 금액만 심사 신청" }).click();
    await expect(page.getByText("아직 지급하지 않았어요")).toBeVisible();
    await capture("approval");
    const boxes = await page
      .locator(".approval-amounts > div")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    expect(boxes[0]).toBe(boxes[1]);
    await page
      .getByRole("button", { name: "약정하고 수강 확정", exact: true })
      .click();
    await page.screenshot({ path: `screenshots/audit-agreement-${width}.png` });
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(
      await page
        .locator(".button")
        .first()
        .evaluate((el) => getComputedStyle(el).transitionDuration),
    ).toBe("0s");
  });
}
