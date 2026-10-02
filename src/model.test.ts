import { describe, it, expect } from "vitest";
import {
  sample,
  schedule,
  pay,
  stop,
  refund,
  totals,
  invalidate,
  validate,
  monthDate,
} from "./model";
function approved() {
  return {
    ...sample(),
    support: 1320000,
    confirmed: true,
    reviewed: true,
    agreed: true,
    payments: schedule(1080000, 4, "2026-11-02"),
  };
}
describe("원 단위 지급과 정산", () => {
  it("승인만으로는 빚이 생기지 않고 지급한 만큼만 반영한다", () => {
    let s = approved();
    expect(totals(s).debt).toBe(0);
    s = pay(s, 1);
    expect(totals(s).debt).toBe(270000);
    expect(pay(s, 1)).toEqual(s);
    s = pay(s, 2);
    expect(totals(s).debt).toBe(540000);
    s = stop(s, "2026-12-02");
    expect(totals(s)).toMatchObject({
      debt: 540000,
      limit: 540000,
      cancelled: 540000,
      pending: 0,
    });
    expect(pay(s)).toEqual(s);
    s = refund(s);
    expect(totals(s).debt).toBe(540000);
    s = refund(s, true);
    expect(totals(s)).toMatchObject({
      debt: 440000,
      limit: 540000,
      repaid: 100000,
    });
    expect(refund(s, true)).toEqual(s);
  });
  it("지급 전 취소는 채무·한도 0원", () => {
    const s = stop(approved(), "2026-11-01");
    expect(totals(s)).toMatchObject({ debt: 0, limit: 0, cancelled: 1080000 });
    expect(pay(s)).toEqual(s);
  });
  it("나머지 원은 마지막 회차에만 배분한다", () => {
    for (const amount of [0, 1, 1000001, 9000000])
      for (const months of [1, 3, 4, 6]) {
        const p = schedule(amount, months, "2026-01-31");
        expect(p.reduce((a, v) => a + v.amount, 0)).toBe(amount);
        expect(
          p.every((v) => Number.isInteger(v.amount) && v.amount >= 0),
        ).toBe(true);
      }
    expect(monthDate("2026-01-31", 1)).toBe("2026-02-28");
    expect(monthDate("2026-11-02", 3)).toBe("2027-02-02");
  });
  it("상위 변경은 후속 상태를 초기화한다", () => {
    expect(invalidate(approved())).toMatchObject({
      reviewed: false,
      agreed: false,
      payments: [],
      confirmed: false,
      support: 0,
      maxStep: 1,
    });
  });
  it("잘못된 금액·기관·기간을 거른다", () => {
    expect(validate(sample())).toEqual({});
    for (const amount of ["0", "-1", "NaN", "1.5", "9000001"]) {
      const s = sample();
      s.form.amount = amount;
      expect(validate(s).amount).toBeTruthy();
    }
    const s = sample();
    s.form.institution = "미등록";
    s.form.info = "불일치";
    s.form.months = "12";
    expect(Object.keys(validate(s))).toEqual(
      expect.arrayContaining(["institution", "info", "months"]),
    );
  });
  it("확인 전 환불과 약정 전 지급은 반영하지 않는다", () => {
    let s = approved();
    s.agreed = false;
    expect(pay(s)).toEqual(s);
    s = approved();
    expect(refund(s, true)).toEqual(s);
  });
});
