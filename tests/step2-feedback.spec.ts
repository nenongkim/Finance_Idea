import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`지원 미확정 심사 클릭 피드백과 재진행 ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page
      .getByRole("button", { name: "지원 씨 사례 체험", exact: true })
      .click();
    await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
    const submit = page.getByRole("button", { name: "남은 금액만 심사 신청" });
    for (let attempt = 0; attempt < 2; attempt++) {
      await submit.click();
      await expect(page.getByRole("status")).toContainText(
        "먼저 모의 지원 확인",
      );
      await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("status")).toBeFocused();
    }
    await page.screenshot({ path: `screenshots/step2-feedback-${width}.png` });
    await page
      .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
      .click();
    await submit.click();
    await expect(page.getByText("아직 지급하지 않았어요")).toBeVisible();
    await expect(page.locator(".approval-amounts")).toContainText(
      "1,080,000원",
    );
  });
}
