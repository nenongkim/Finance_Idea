import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function start(page: Page) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "지원 씨 사례 체험", exact: true })
    .click();
}
async function result(page: Page) {
  await start(page);
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await page
    .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
    .click();
  await page.getByRole("button", { name: "남은 금액만 심사 신청" }).click();
  await expect(page.getByText("아직 지급하지 않았어요")).toBeVisible();
}
test("모든 소개 내비게이션 및 진입 CTA", async ({ page }) => {
  await page.goto("/");
  for (const [name, id] of [
    ["이용 방법", "how"],
    ["지원금 계산", "calculator"],
    ["자주 묻는 질문", "faq"],
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator("#" + id)).toBeInViewport();
  }
  await page.locator(".brand").click();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  for (const name of [
    "체험 시작",
    "청구서로 시작하기",
    "직접 체험해 보기",
    "지원 씨의 처음부터 따라가기",
    "수강 먼저 체험하기",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".workspace")).toBeVisible();
    await page.locator(".brand").click();
  }
  await page
    .getByRole("button", { name: "청구서로 시작하기", exact: true })
    .click();
  await page.goBack();
  await expect(page.locator(".hero")).toBeVisible();
  await page.goForward();
  await expect(page.locator(".workspace")).toBeVisible();
});
test("청구서 삭제·보완 예시·용량 검증·PDF 파일", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "청구서 삭제" }).click();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await expect(
    page.getByText("PNG, JPG 또는 PDF 청구서를 첨부하거나 예시를 불러오세요."),
  ).toBeVisible();
  await page.getByText("보완이 필요한 예시도 체험하기").click();
  await page.getByRole("button", { name: "미등록 기관 예시" }).click();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await expect(page.locator("#institution-error")).toContainText("미등록 기관");
  await page.getByRole("button", { name: "금액 불일치 예시" }).click();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await expect(page.locator("#info-error")).toContainText("불일치");
  await page.getByRole("button", { name: "예시 청구서 불러오기" }).click();
  await page.locator("#file").setInputFiles({
    name: "large.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(
    page.getByText("0바이트를 초과하고 5MB 이하인 파일을 선택해 주세요."),
  ).toBeVisible();
  await page.locator("#file").setInputFiles({
    name: "receipt.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 demo"),
  });
  await expect(page.locator(".file-info")).toContainText("receipt.pdf");
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await expect(
    page.getByRole("heading", { name: "덜 빌릴 수 있는 방법을 찾았어요" }),
  ).toBeVisible();
});
test("일정·약정 체크 동기화·모달 취소·새 시나리오·수정 잠금", async ({
  page,
}) => {
  await result(page);
  for (const name of ["지급 일정 보기", "약정 내용 보기"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.getByRole("dialog").locator(".schedule-row")).toHaveCount(
      4,
    );
    await page.getByRole("button", { name: "확인하고 닫기" }).click();
  }
  await page
    .getByRole("button", { name: "약정하고 수강 확정", exact: true })
    .click();
  await page
    .getByRole("button", { name: "약정 완료하고 이용 현황 보기" })
    .click();
  await expect(page.getByRole("alert")).toContainText("네 가지");
  await page.getByLabel("전체 동의", { exact: true }).check();
  await page.getByLabel("지급 일정을 확인했습니다.").uncheck();
  await expect(page.getByLabel("전체 동의", { exact: true })).not.toBeChecked();
  await page.getByLabel("지급 일정을 확인했습니다.").check();
  await expect(page.getByLabel("전체 동의", { exact: true })).toBeChecked();
  await page
    .getByRole("button", { name: "약정 완료하고 이용 현황 보기" })
    .click();
  await page.getByRole("button", { name: "2개월 수강 후 상태 보기" }).click();
  await page.locator(".steps button").first().click();
  await expect(page.getByRole("dialog")).toContainText("이미 지급된 체험");
  await page.getByRole("button", { name: "돌아가기", exact: true }).click();
  await page.getByRole("button", { name: "수강 중단하기" }).click();
  await page.getByLabel("중단일").fill("2026-01-01");
  await page.getByRole("button", { name: "중단 확정", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("가상 시계");
  await page.getByRole("button", { name: "돌아가기", exact: true }).click();
  await expect(page.getByTestId("debt")).toHaveText("540,000원");
  await page.getByRole("button", { name: "개강 전 상태로 새 체험" }).click();
  await page.getByRole("button", { name: "개강 전으로 초기화" }).click();
  await expect(page.getByTestId("debt")).toHaveText("0원");
  await page
    .getByRole("button", { name: "처음부터 다시 체험", exact: true })
    .click();
  await page.getByRole("button", { name: "닫기", exact: true }).click();
  await expect(page.getByTestId("debt")).toHaveText("0원");
});
test("100% 지원·금액 나머지·새 체험 대체", async ({ page }) => {
  await page.goto("/");
  await page.locator("#calc-rate").fill("100");
  await page.getByRole("button", { name: "이 금액으로 체험하기" }).click();
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await page
    .getByRole("button", { name: "모의 지원 확인 완료", exact: true })
    .click();
  await page.getByRole("button", { name: "남은 금액만 심사 신청" }).click();
  await expect(page.locator(".approval-amounts")).toContainText("0원");
  await page
    .getByRole("button", { name: "약정하고 수강 확정", exact: true })
    .click();
  await page.getByLabel("전체 동의", { exact: true }).check();
  await page
    .getByRole("button", { name: "약정 완료하고 이용 현황 보기" })
    .click();
  await page.locator(".brand").click();
  await page
    .getByRole("button", { name: "지원 씨 사례 체험", exact: true })
    .click();
  await page.getByRole("button", { name: "새 체험 시작", exact: true }).click();
  await expect(page.getByLabel("청구 금액 (원)")).toHaveValue("2400000");
});
test("접근성 주요 화면 및 모달", async ({ page }) => {
  await page.goto("/");
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await start(page);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole("button", { name: "무상지원 먼저 확인하기" }).click();
  await page.getByRole("button", { name: "카드 발급 안내" }).click();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});
