import { test, expect, type Page } from "@playwright/test";
async function sampleStart(page: Page) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "지원 씨 사례 체험", exact: true })
    .click();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
}
async function approve(page: Page) {
  await sampleStart(page);
  await page
    .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
    .click();
  await page.getByRole("button", { name: "남은 금액만 심사 신청" }).click();
  await expect(page.getByText("아직 지급하지 않았어요")).toBeVisible();
}
async function agree(page: Page) {
  await approve(page);
  await page
    .getByRole("button", { name: "약정하고 수강 확정", exact: true })
    .click();
  await page.getByLabel("전체 동의", { exact: true }).check();
  await page
    .getByRole("button", { name: "약정 완료하고 이용 현황 보기" })
    .click();
}
test("신청부터 중단·환불·복원·초기화까지", async ({ page }) => {
  await agree(page);
  await expect(page.getByTestId("debt")).toHaveText("0원");
  await page.getByRole("button", { name: "다음 회차 지급 체험" }).click();
  await expect(page.getByTestId("debt")).toHaveText("270,000원");
  await page.getByRole("button", { name: "다음 회차 지급 체험" }).click();
  await expect(page.getByTestId("debt")).toHaveText("540,000원");
  await page.getByRole("button", { name: "2개월 수강 후 상태 보기" }).click();
  await expect(page.getByTestId("debt")).toHaveText("540,000원");
  await page.getByRole("button", { name: "수강 중단하기" }).click();
  await page.getByRole("button", { name: "중단 확정", exact: true }).click();
  await expect(
    page.locator(".schedule-row .status").filter({ hasText: "취소" }),
  ).toHaveCount(2);
  await page.getByRole("button", { name: "다음 회차 지급 체험" }).click();
  await expect(page.getByTestId("debt")).toHaveText("540,000원");
  await page.getByRole("button", { name: "환불 100,000원 확인 요청" }).click();
  await expect(page.getByTestId("debt")).toHaveText("540,000원");
  await page.getByRole("button", { name: "환불 입금·상환 확인 체험" }).click();
  await page
    .getByRole("button", { name: "상환 확인 완료", exact: true })
    .click();
  await expect(page.getByTestId("debt")).toHaveText("440,000원");
  await expect(page.getByTestId("limit")).toHaveText("540,000원");
  await page.getByRole("button", { name: "환불 100,000원 확인 요청" }).click();
  await expect(page.getByTestId("debt")).toHaveText("440,000원");
  await page.reload();
  await expect(page.getByTestId("debt")).toHaveText("440,000원");
  await page.getByRole("button", { name: "상환 일정 보기" }).click();
  await expect(page.getByRole("dialog")).toContainText("체험용 원금 일정");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "상환 일정 보기" }),
  ).toBeFocused();
  await page.evaluate(() => localStorage.setItem("other-app", "keep"));
  await page.getByRole("button", { name: "데모 초기화", exact: true }).click();
  await page.getByRole("button", { name: "새 체험 시작", exact: true }).click();
  await expect(page.getByLabel("교육기관", { exact: true })).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("other-app"))).toBe(
    "keep",
  );
});
test("지급 전 취소", async ({ page }) => {
  await approve(page);
  await page
    .getByRole("button", { name: "지급 전 신청 취소", exact: true })
    .click();
  await page.getByRole("button", { name: "신청 취소 확정" }).click();
  await expect(page.getByTestId("debt")).toHaveText("0원");
  await expect(page.getByTestId("limit")).toHaveText("0원");
});
test("지원 분기와 상위 수정", async ({ page }) => {
  await sampleStart(page);
  await page.getByLabel("추가 확인 필요", { exact: true }).check();
  await page.getByRole("button", { name: "남은 금액만 심사 신청" }).click();
  await expect(page.getByRole("status")).toContainText("먼저 모의 지원 확인");
  await page.getByRole("button", { name: "과정·자격 보완 확인 체험" }).click();
  await page
    .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
    .click();
  await page.getByLabel("해당 과정 지원 없음", { exact: true }).check();
  await page
    .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
    .click();
  await page.getByRole("button", { name: "남은 금액만 심사 신청" }).click();
  await expect(page.locator(".approval-amounts")).toContainText("2,400,000원");
  await page.locator(".steps button").first().click();
  await page.getByLabel("청구 금액 (원)").fill("1000001");
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("sugang-first.demo.v1")!),
  );
  expect(state.reviewed).toBe(false);
  expect(state.payments).toEqual([]);
});
test("입력·첨부 오류, 이미지 업로드, 새로고침 재첨부 안내", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "청구서로 시작하기", exact: true })
    .click();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await expect(page.getByLabel("교육기관", { exact: true })).toBeFocused();
  await expect(page.getByText("이 항목을 입력해 주세요.")).toHaveCount(3);
  await page
    .locator("#file")
    .setInputFiles({
      name: "bad.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("bad"),
    });
  await expect(
    page.getByText("PNG, JPG, PDF 형식만 첨부할 수 있어요."),
  ).toBeVisible();
  await page.getByRole("button", { name: "예시 청구서 불러오기" }).click();
  await page
    .locator("#file")
    .setInputFiles({
      name: "receipt.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
  await expect(page.getByAltText("첨부한 청구서 미리보기")).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("파일 정보만 복원됨 · 진행하려면 재첨부가 필요해요."),
  ).toBeVisible();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await expect(
    page.getByText(
      "저장된 파일 정보만 복원되었습니다. 청구서를 다시 첨부해 주세요.",
    ),
  ).toBeVisible();
});
test("소개 탭·FAQ·계산·모달 키보드", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 3; i++) {
    await page.getByRole("tab").nth(i).click();
    await expect(page.getByRole("tab").nth(i)).toHaveAttribute(
      "aria-selected",
      "true",
    );
  }
  for (const item of await page.locator(".faq-item button").all()) {
    await item.click();
    await expect(item).toHaveAttribute("aria-expanded", "true");
  }
  await page.locator("#calc-amount").fill("0");
  await expect(
    page.getByText("수강료를 1~9,000,000원의 정수로 입력해 주세요."),
  ).toBeVisible();
  await page.locator("#calc-amount").fill("1000001");
  await page.getByRole("button", { name: "이 금액으로 체험하기" }).click();
  await expect(page.getByLabel("청구 금액 (원)")).toHaveValue("1000001");
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  for (const name of [
    "지원 제도 자세히 보기",
    "카드 발급 안내",
    "고용24 안내",
  ]) {
    const trigger = page.getByRole("button", { name });
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    expect(
      await page.evaluate(() => !!document.activeElement?.closest("dialog")),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
});
for (const width of [390, 768, 1440])
  test(`레이아웃 ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    await page.screenshot({
      path: `screenshots/home-${width}.png`,
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 390) {
      await page.getByRole("button", { name: "메뉴", exact: true }).click();
      await page
        .getByRole("button", { name: "이용 방법", exact: true })
        .click();
      await expect(page.locator("#how")).toBeInViewport();
    }
    await agree(page);
    await page.screenshot({
      path: `screenshots/dashboard-${width}.png`,
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "상환 일정 보기" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
