export const KEY = "sugang-first.demo.v1";
export type Form = {
  institution: string;
  course: string;
  months: string;
  start: string;
  amount: string;
  info: string;
  route: string;
};
export type Attachment = {
  name: string;
  type: string;
  size: number;
  example: boolean;
};
export type Payment = {
  id: number;
  date: string;
  amount: number;
  status: "예정" | "지급 완료" | "취소";
};
export type State = {
  form: Form;
  file: Attachment | null;
  rate: number;
  branch: "yes" | "check" | "no";
  confirmed: boolean;
  support: number;
  reviewed: boolean;
  agreed: boolean;
  payments: Payment[];
  stopped: boolean;
  cancelled: boolean;
  refund: "none" | "pending" | "done";
  refundAmount: number;
  clock: string;
  step: number;
  maxStep: number;
};
export const fresh = (): State => ({
  form: {
    institution: "",
    course: "",
    months: "4",
    start: "2026-11-02",
    amount: "",
    info: "",
    route: "card",
  },
  file: null,
  rate: 55,
  branch: "yes",
  confirmed: false,
  support: 0,
  reviewed: false,
  agreed: false,
  payments: [],
  stopped: false,
  cancelled: false,
  refund: "none",
  refundAmount: 0,
  clock: "2026-11-01",
  step: 1,
  maxStep: 1,
});
export const sample = (): State => ({
  ...fresh(),
  form: {
    institution: "예시컴퓨터학원",
    course: "사무자동화 실무",
    months: "4",
    start: "2026-11-02",
    amount: "2400000",
    info: "데모 등록번호 EDU-2026 · 예시은행 000-1234 · 예시컴퓨터학원",
    route: "card",
  },
  file: {
    name: "예시_청구서.pdf",
    type: "application/pdf",
    size: 24576,
    example: true,
  },
});
export const won = (n: number) =>
  new Intl.NumberFormat("ko-KR").format(n) + "원";
export function monthDate(start: string, offset: number) {
  const [y, m, d] = start.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + offset, 0)).getUTCDate();
  return `${y + Math.floor((m - 1 + offset) / 12)}-${String(((m - 1 + offset) % 12) + 1).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}
export function schedule(
  amount: number,
  months: number,
  start: string,
): Payment[] {
  const base = Math.floor(amount / months);
  return Array.from({ length: months }, (_, i) => ({
    id: i + 1,
    date: monthDate(start, i),
    amount: i === months - 1 ? amount - base * (months - 1) : base,
    status: "예정",
  }));
}
export function totals(s: State) {
  const paid = s.payments
    .filter((p) => p.status === "지급 완료")
    .reduce((a, p) => a + p.amount, 0);
  const repaid = s.refund === "done" ? s.refundAmount : 0;
  return {
    approved: s.reviewed ? Number(s.form.amount) - s.support : 0,
    paid,
    repaid,
    debt: Math.max(0, paid - repaid),
    limit: paid,
    pending: s.payments
      .filter((p) => p.status === "예정")
      .reduce((a, p) => a + p.amount, 0),
    cancelled: s.payments
      .filter((p) => p.status === "취소")
      .reduce((a, p) => a + p.amount, 0),
  };
}
export function pay(s: State, id?: number): State {
  if (!s.agreed || s.stopped || s.cancelled) return s;
  const next = s.payments.find((p) => p.status === "예정");
  if (!next || (id !== undefined && id !== next.id)) return s;
  return {
    ...s,
    clock: next.date,
    payments: s.payments.map((p) =>
      p.id === next.id ? { ...p, status: "지급 완료" } : p,
    ),
  };
}
export function stop(s: State, date: string): State {
  return {
    ...s,
    stopped: true,
    clock: date,
    payments: s.payments.map((p) =>
      p.status === "예정" ? { ...p, status: "취소" } : p,
    ),
  };
}
export function refund(s: State, confirm = false): State {
  if (!s.stopped || totals(s).paid === 0 || s.refund === "done") return s;
  if (confirm && s.refund !== "pending") return s;
  return {
    ...s,
    refund: confirm ? "done" : "pending",
    refundAmount: Math.min(100000, totals(s).paid),
  };
}
export function invalidate(s: State): State {
  return {
    ...fresh(),
    form: s.form,
    file: s.file,
    rate: s.rate,
    branch: s.branch,
  };
}
export function validate(s: State) {
  const e: Record<string, string> = {};
  const f = s.form;
  for (const k of ["institution", "course", "info"] as const)
    if (!f[k].trim()) e[k] = "이 항목을 입력해 주세요.";
  if (
    !/^\d+$/.test(f.amount) ||
    !Number.isSafeInteger(+f.amount) ||
    +f.amount < 1 ||
    +f.amount > 9000000
  )
    e.amount = "청구 금액은 1~9,000,000원의 정수로 입력해 주세요. (체험 범위)";
  if (!/^\d+$/.test(f.months) || +f.months < 1 || +f.months > 6)
    e.months = "시범 제안 범위인 1~6개월로 입력해 주세요.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.start) || isNaN(Date.parse(f.start)))
    e.start = "올바른 개강일을 입력해 주세요.";
  if (!s.file)
    e.file = "PNG, JPG 또는 PDF 청구서를 첨부하거나 예시를 불러오세요.";
  if (f.institution.includes("미등록"))
    e.institution =
      "미등록 기관은 초기 참여 대상이 아닙니다. 등록 기관의 청구서로 보완해 주세요.";
  if (f.info.includes("불일치"))
    e.info =
      "등록 금액 또는 수납 정보가 불일치합니다. 기관에 정정 청구서를 요청해 주세요.";
  return e;
}
