import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  FileText,
  Menu,
  Sprout,
  X,
  ShieldCheck,
  Plus,
  Cloud,
} from "lucide-react";
import {
  KEY,
  fresh,
  sample,
  won,
  schedule,
  totals,
  pay,
  stop,
  refund,
  invalidate,
  validate,
  type State,
  type Form,
} from "./model";
const steps = ["청구서로 신청", "먼저 잇다", "심사와 약정", "지급과 정산"];
const descriptions = [
  "결제 전 청구서로 시작해요.",
  "빌리기 전에 무상지원부터.",
  "승인과 실제 채무를 구분해요.",
  "실제로 쓴 만큼만 남아요.",
];
function Icon({ kind = "book", size = 28 }: { kind?: string; size?: number }) {
  return kind === "bill" ? (
    <FileText size={size} />
  ) : kind === "calendar" ? (
    <CalendarDays size={size} />
  ) : kind === "sprout" ? (
    <Sprout size={size} />
  ) : (
    <BookOpen size={size} />
  );
}
function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="tag">
      <Sprout size={14} />
      {children}
    </span>
  );
}
function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const d = ref.current!;
    d.showModal();
    return () => {
      d.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-labelledby="modal-title"
    >
      <div className="dialog-head">
        <h2 id="modal-title">{title}</h2>
        <button className="icon-button" aria-label="닫기" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function FlowArt({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={"flow-art " + (compact ? "compact" : "")}
      aria-label="청구서에서 무상지원을 확인하고 필요한 금액만 지급해 수강을 시작하는 흐름"
    >
      <div className="cloud cloud-a">
        <Cloud />
      </div>
      <div className="cloud cloud-b">
        <Cloud />
      </div>
      <div className="flow-paper">
        <div className="paper-top">
          <FileText /> 나의 청구서
        </div>
        <span className="tiny">결제 전에도 괜찮아요</span>
        <strong>배우고 싶은 마음</strong>
        <div className="paper-line" />
        <div className="paper-line short" />
        <div className="paper-total">
          수강료 <b>2,400,000원</b>
        </div>
        <span className="stamp">납부 전</span>
      </div>
      <span className="connector">········→</span>
      <div className="flow-center">
        <div className="burst">
          <Sprout size={65} />
        </div>
        <span className="tag">무상지원 먼저 확인</span>
        <small>필요한 금액만 연결해요</small>
      </div>
      <span className="connector">········→</span>
      <div className="flow-output">
        <div className="output-title">
          <BookOpen /> 배움의 시작
        </div>
        <div>
          <Check /> 무상지원부터
        </div>
        <div>
          <Check /> 남은 금액만
        </div>
        <div>
          <Check /> 쓴 만큼만
        </div>
        <span className="tiny">청구서 한 장으로, 한 걸음 먼저.</span>
      </div>
    </div>
  );
}
const features = [
  {
    name: "먼저 잇다",
    label: "01 · 덜 빌리기",
    title: "빌리기 전에,\n받을 수 있는 지원부터.",
    text: "같은 과정에 받을 수 있는 무상지원을 먼저 확인해요. 확인된 지원금을 빼고, 꼭 필요한 금액만 심사합니다.",
    amount: "2,400,000원 → 1,080,000원",
    caption: "지원 55%를 가정한 가상 사례 · 실제 자격 판정 아님",
    kind: "sprout",
  },
  {
    name: "청구서 심사",
    label: "02 · 먼저 시작하기",
    title: "결제한 영수증 대신,\n결제 전 청구서로.",
    text: "기관과 과정, 수강 기간, 금액이 담긴 청구서로 신청해요. 자격과 상환능력 심사는 유지하고 신청의 순서를 바꿉니다.",
    amount: "청구서 → 심사 → 지급 → 수강",
    caption: "일반 과정은 기관 직접 지급 · 카드 과정은 별도 제안 경로",
    kind: "bill",
  },
  {
    name: "쓴 만큼만",
    label: "03 · 한도 지키기",
    title: "승인받은 금액과\n지금 생긴 빚은 달라요.",
    text: "실제 지급된 금액만 채무와 한도 사용액에 반영해요. 수강을 중단하면 아직 지급하지 않은 회차는 취소합니다.",
    amount: "승인 108만 원 / 지급 54만 원",
    caption: "월 단위 지급은 2단계 제안 기능을 포함한 미래 체험",
    kind: "calendar",
  },
];
const faqs = [
  [
    "영수증이 없어도 신청할 수 있나요?",
    "이 제안에서는 기관·과정·기간·금액·수납 정보가 적힌 미납 청구서로 신청합니다. 보증·대출 자격과 상환능력 심사는 유지합니다. 현재 운영되는 공식 신청 서비스는 아닙니다.",
  ],
  [
    "승인되면 바로 빚이 생기나요?",
    "제안 구조에서 승인은 지원 가능액의 예약입니다. 실제 지급된 금액만 채무와 이번 신청의 한도 사용액에 반영하며, 지급 전 취소 시 둘 다 0원입니다.",
  ],
  [
    "수강을 중단하면 어떻게 되나요?",
    "월 단위 지급을 도입한 미래 흐름에서는 미지급 회차를 취소합니다. 이미 지급된 금액은 채무에 남고, 환불 입금과 상환이 확인된 뒤에만 채무를 줄입니다. 한도 복원은 별도 검토 과제입니다.",
  ],
  [
    "무상지원은 반드시 받을 수 있나요?",
    "아니요. 과정과 신청자 유형에 따라 달라집니다. 예상 지원액은 확정액이 아니며, 확인된 지원액만 심사 요청액에서 차감합니다. 국민취업지원제도 안내는 수강료 지원으로 자동 합산하지 않습니다.",
  ],
  [
    "지금 실제로 신청할 수 있는 서비스인가요?",
    "아니요. 선배움은 공모전 제안 프로토타입입니다. 모든 조회·심사·약정·지급은 가상 체험이며, 월별 지급과 고용24 연계는 2단계 제안 기능입니다. 실제 지원은 공식 기관에서 확인해야 합니다.",
  ],
];
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    return s && s.form && Array.isArray(s.payments) ? s : fresh();
  } catch {
    return fresh();
  }
}
export default function App() {
  const [s, setS] = useState<State>(load);
  const [page, setPage] = useState(
    location.hash.startsWith("#/apply") ? "apply" : "home",
  );
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState(0);
  const [faq, setFaq] = useState(-1);
  const [modal, setModal] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState("");
  const [attached, setAttached] = useState(false);
  const [calc, setCalc] = useState("2400000");
  const [rate, setRate] = useState("55");
  const [checks, setChecks] = useState([false, false, false, false]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("취업");
  const [stopDate, setStopDate] = useState("2026-12-02");
  const [storageError, setStorageError] = useState(false);
  const t = totals(s);
  const calcOK =
    /^\d+$/.test(calc) &&
    +calc > 0 &&
    +calc <= 9000000 &&
    /^\d+$/.test(rate) &&
    +rate >= 0 &&
    +rate <= 100;
  const estimated =
    s.branch === "no" ? 0 : Math.floor((+s.form.amount * s.rate) / 100);
  const path =
    s.form.route === "card"
      ? "카드 연결계좌 지정 실행 → 카드 결제 확인"
      : "교육기관 직접 지급";
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [s]);
  useEffect(() => {
    const fn = () => {
      setPage(location.hash.startsWith("#/apply") ? "apply" : "home");
      setMenu(false);
    };
    addEventListener("hashchange", fn);
    return () => removeEventListener("hashchange", fn);
  }, []);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  useEffect(() => {
    if (page === "apply") window.scrollTo({ top: 0, behavior: "instant" });
  }, [s.step, page]);
  function navigate(p: string) {
    location.hash = p === "apply" ? "/apply" : "/";
    setPage(p);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function section(id: string) {
    navigate("home");
    setTimeout(
      () =>
        document.getElementById(id)?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        }),
      30,
    );
  }
  function begin(example = false) {
    if (t.paid || s.agreed) {
      setModal(example ? "replace-example" : "replace-empty");
      return;
    }
    if (example) setS(sample());
    navigate("apply");
  }
  function reset(example = false) {
    setS(example ? sample() : fresh());
    setErrors({});
    setPreview("");
    setAttached(false);
    setModal("");
    setNotice("새 체험을 시작했어요.");
    navigate("apply");
  }
  function edit(k: keyof Form, value: string) {
    setS((old) => ({ ...invalidate(old), form: { ...old.form, [k]: value } }));
    setErrors((e) => ({ ...e, [k]: "" }));
  }
  function goStep(step: number) {
    if (t.paid && step < 4) {
      setModal("locked");
      return;
    }
    if (step <= s.maxStep) {
      setS({ ...s, step });
      setErrors({});
      setNotice("");
      window.scrollTo({ top: 0, behavior: "instant" });
    } else setNotice("현재 단계를 완료하면 다음 단계가 열려요.");
  }
  function next() {
    const e = validate(s);
    if (s.file && !s.file.example && !attached)
      e.file =
        "저장된 파일 정보만 복원되었습니다. 청구서를 다시 첨부해 주세요.";
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(Object.keys(e)[0])?.focus();
      return;
    }
    setS({ ...s, step: 2, maxStep: Math.max(2, s.maxStep) });
    setNotice("");
  }
  function review() {
    if (!s.confirmed) {
      setNotice(
        "먼저 모의 지원 확인을 완료해 주세요. 추가 확인이 필요하다면 보완 확인을 진행할 수 있어요.",
      );
      requestAnimationFrame(() => {
        const message = document.getElementById("support-feedback");
        message?.focus({ preventScroll: true });
        message?.scrollIntoView({ block: "center", behavior: "instant" });
      });
      return;
    }
    setBusy(true);
    setTimeout(() => {
      setS((old) => ({
        ...old,
        reviewed: true,
        step: 3,
        maxStep: 3,
        payments: schedule(
          +old.form.amount - old.support,
          +old.form.months,
          old.form.start,
        ),
      }));
      setBusy(false);
      setNotice("");
    }, 650);
  }
  function fileChange(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "application/pdf"].includes(file.type)) {
      setErrors({ ...errors, file: "PNG, JPG, PDF 형식만 첨부할 수 있어요." });
      return;
    }
    if (file.size > 5 * 1024 * 1024 || file.size === 0) {
      setErrors({
        ...errors,
        file: "0바이트를 초과하고 5MB 이하인 파일을 선택해 주세요.",
      });
      return;
    }
    setS({
      ...invalidate(s),
      file: {
        name: file.name,
        type: file.type,
        size: file.size,
        example: false,
      },
    });
    setAttached(true);
    setPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : "");
    setErrors({ ...errors, file: "" });
  }
  function field(k: keyof Form, label: string, type = "text") {
    return (
      <div className="field">
        <label htmlFor={k}>{label}</label>
        {k === "info" ? (
          <textarea
            id={k}
            rows={3}
            value={s.form[k]}
            onChange={(e) => edit(k, e.target.value)}
            aria-invalid={!!errors[k]}
            aria-describedby={errors[k] ? k + "-error" : undefined}
          />
        ) : (
          <input
            id={k}
            type={type}
            value={s.form[k]}
            onChange={(e) => edit(k, e.target.value)}
            aria-invalid={!!errors[k]}
            aria-describedby={errors[k] ? k + "-error" : undefined}
          />
        )}
        {errors[k] && (
          <p className="error" id={k + "-error"}>
            {errors[k]}
          </p>
        )}
      </div>
    );
  }
  function scheduleView() {
    return (
      <div className="schedule">
        {s.payments.map((p) => (
          <div className="schedule-row" key={p.id}>
            <span
              className={"round " + (p.status === "지급 완료" ? "mint" : "")}
            >
              {p.id}
            </span>
            <div>
              <b>{p.date}</b>
              <small>{path}</small>
            </div>
            <strong>{won(p.amount)}</strong>
            <span className={"status " + (p.status === "취소" ? "pink" : "")}>
              {p.status}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      <div className="demo-banner">
        공모전 제안 프로토타입 <span>·</span> 모든 심사와 지급은 가상 체험입니다
      </div>
      <header className="nav">
        <button className="brand" onClick={() => navigate("home")}>
          <span className="brand-symbol">
            <BookOpen size={24} />
            <Sprout size={18} />
          </span>
          선배움<span className="brand-dot">.</span>
        </button>
        <button
          className="mobile-menu icon-button"
          aria-label="메뉴"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav className={menu ? "open" : ""} aria-label="주 메뉴">
          <button onClick={() => section("how")}>이용 방법</button>
          <button onClick={() => section("calculator")}>지원금 계산</button>
          <button onClick={() => section("faq")}>자주 묻는 질문</button>
          <button className="button primary small" onClick={() => begin()}>
            체험 시작 <ArrowUpRight size={16} />
          </button>
        </nav>
      </header>
      {storageError && (
        <p role="alert" className="notice">
          브라우저 저장 공간을 사용할 수 없어 새로고침 시 진행이 유지되지 않을
          수 있어요.
        </p>
      )}
      {page === "home" ? (
        <main>
          <section className="hero">
            <div className="hero-layout container">
              <div className="hero-copy">
                <Tag>청년의 시작을 앞당기는 제안</Tag>
                <h1>
                  결제보다
                  <br />
                  <span>배움이 먼저.</span>
                </h1>
                <p>
                  청구서로 신청하고, 무상지원부터 확인하세요.
                  <br />
                  실제로 지급된 금액만 빚으로 남도록.
                </p>
                <div className="actions centered">
                  <button className="button primary" onClick={() => begin()}>
                    청구서로 시작하기 <ArrowRight size={19} />
                  </button>
                  <button className="button white" onClick={() => begin(true)}>
                    지원 씨 사례 체험 <ArrowUpRight size={18} />
                  </button>
                </div>
                <small className="hero-footnote">
                  월 단위 지급까지 담은 미래 이용 흐름을 경험해 보세요.
                </small>
              </div>
              <FlowArt />
            </div>
            <div className="hero-bottom">
              <span>납부 전 신청</span>
              <span>무상지원 먼저</span>
              <span>실제 지급만 채무로</span>
              <Sprout />
              <span>시작의 순서를 바꿉니다</span>
            </div>
          </section>
          <section className="problem">
            <div className="container problem-inner">
              <div>
                <Tag>배움 앞에 놓인 작은 문턱</Tag>
                <h2>
                  먼저 내야 한다면,
                  <br />
                  시작하지 못하니까.
                </h2>
                <p>
                  배우고 싶은 과정은 찾았는데,
                  <br />
                  수강료를 먼저 낼 여유가 없다면 어떨까요?
                </p>
                <p>
                  선배움은 심사 기준을 낮추는 대신
                  <br />
                  <b>돈을 마련해야 하는 순서를 바꿉니다.</b>
                </p>
              </div>
              <div className="problem-graphic">
                <span className="problem-note pink">영수증이 있어야 신청?</span>
                <span className="problem-note cream">
                  지원받을 수 있는지 몰라서
                </span>
                <span className="problem-note lavender">
                  듣지 않은 수업까지 빚으로?
                </span>
                <div className="hand-note">
                  <Sprout /> 이제, 배움이 먼저.
                </div>
              </div>
            </div>
          </section>
          <section className="features" id="how">
            <div className="container">
              <div className="section-intro">
                <Tag>선배움의 세 가지 장치</Tag>
                <h2>
                  순서가 바뀌면,
                  <br className="mobile-only" /> 시작이 달라져요.
                </h2>
                <p>신청부터 정산까지, 청년의 입장에서 다시 잇습니다.</p>
              </div>
              <div className="tabs" role="tablist" aria-label="세 가지 장치">
                {features.map((f, i) => (
                  <button
                    key={f.name}
                    role="tab"
                    id={"tab-" + i}
                    aria-selected={tab === i}
                    aria-controls="feature-panel"
                    tabIndex={tab === i ? 0 : -1}
                    onKeyDown={(e) => {
                      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
                        e.preventDefault();
                        const n = (tab + (e.key === "ArrowRight" ? 1 : 2)) % 3;
                        setTab(n);
                        document.getElementById("tab-" + n)?.focus();
                      }
                    }}
                    onClick={() => setTab(i)}
                  >
                    {i + 1}. {f.name}
                  </button>
                ))}
              </div>
              <div
                className="feature-panel"
                role="tabpanel"
                id="feature-panel"
                aria-labelledby={"tab-" + tab}
              >
                <div className={"feature-art art-" + tab}>
                  <div className="diagram-heading">
                    <Icon kind={features[tab].kind} size={32} />
                    <span>
                      {
                        [
                          "지원금을 먼저 빼면",
                          "신청의 순서를 바꾸면",
                          "두 달 뒤 중단하면",
                        ][tab]
                      }
                    </span>
                  </div>
                  <div className="diagram-rows" key={tab}>
                    {[
                      [
                        ["청구 금액", "240만 원"],
                        ["무상지원 확인", "−132만 원"],
                        ["남은 금액만 심사", "108만 원"],
                      ],
                      [
                        ["01 · 신청", "결제 전 청구서"],
                        ["02 · 확인", "지원 확인 · 심사"],
                        ["03 · 시작", "약정 · 지급 · 수강"],
                      ],
                      [
                        ["승인된 금액", "108만 원"],
                        ["미지급 회차 취소", "54만 원"],
                        ["실제 지급 · 채무", "54만 원"],
                      ],
                    ][tab].map(([label, value], i) => (
                      <div
                        className={i === 2 ? "diagram-result" : ""}
                        key={label}
                      >
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>
                  <small>가상 사례 · 4개월 과정 · 지원 55% 가정</small>
                </div>
                <div className="feature-copy">
                  <span className="eyebrow">{features[tab].label}</span>
                  <h3>{features[tab].title}</h3>
                  <p>{features[tab].text}</p>
                  <div className="amount-strip">{features[tab].amount}</div>
                  <small>{features[tab].caption}</small>
                  <button className="text-button" onClick={() => begin(true)}>
                    직접 체험해 보기 <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </section>
          <section className="case">
            <div className="container">
              <Tag>지원 씨의 가상 이야기</Tag>
              <div className="case-heading">
                <h2>
                  240만 원의 수강료,
                  <br />
                  실제로 생기는 빚은
                  <br className="mobile-only" /> 달라질 수 있어요.
                </h2>
                <p>
                  4개월 과정에 도전하는 지원 씨.
                  <br />
                  무상지원 확인 후, 2개월 만에 취업한다면?
                  <br />
                  <span className="light-note">
                    가상 사례 · 지원금이나 성과를 보장하지 않아요.
                  </span>
                </p>
              </div>
              <div className="case-layout">
                <div className="case-receipt">
                  <div className="receipt-head">
                    <FileText /> 지원 씨의 배움 계산서
                  </div>
                  <div>
                    <span>처음 받은 청구서</span>
                    <strong>2,400,000원</strong>
                  </div>
                  <div>
                    <span>예상 무상지원 · 55% 가정</span>
                    <strong>−1,320,000원</strong>
                  </div>
                  <div className="receipt-final">
                    <span>확인 후 남은 금액 승인</span>
                    <strong>1,080,000원</strong>
                  </div>
                  <small>예상 지원이 모의 확정된 이후의 승인 예시</small>
                </div>
                <div className="case-result">
                  <span className="quote-mark">“</span>
                  <h3>
                    두 달을 배웠다면,
                    <br />
                    지급된 두 달만 남도록.
                  </h3>
                  <div className="case-numbers">
                    <div>
                      <span>2개월 실제 지급 · 현재 채무</span>
                      <strong>
                        54<span>만 원</span>
                      </strong>
                    </div>
                    <div>
                      <span>중단 후 미실행 취소</span>
                      <strong>
                        54<span>만 원</span>
                      </strong>
                    </div>
                  </div>
                  <p>
                    남은 회차는 지급하지 않아 채무와 한도에 넣지 않아요.
                    <br />
                    이미 지급한 금액은 상환 전까지 채무에 남아요.
                  </p>
                  <button
                    className="button primary"
                    onClick={() => begin(true)}
                  >
                    지원 씨의 처음부터 따라가기 <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </section>
          <section className="calculator-section" id="calculator">
            <div className="container calculator">
              <div>
                <Tag>나의 배움, 미리 계산</Tag>
                <h2>
                  얼마나 덜<br />
                  빌릴 수 있을까요?
                </h2>
                <p>
                  지원 비율을 바꿔 보세요.
                  <br />
                  확인된 무상지원만큼 필요한 금액이 줄어요.
                </p>
                <small>
                  체험용 가정입니다. 실제 지원 자격 판정이 아닙니다.
                </small>
              </div>
              <div className="calculator-form">
                <label htmlFor="calc-amount">수강료 (원)</label>
                <input
                  id="calc-amount"
                  inputMode="numeric"
                  value={calc}
                  onChange={(e) => setCalc(e.target.value)}
                />
                <label htmlFor="calc-rate">
                  예시 지원 비율 <span>체험용 가정</span>
                </label>
                <div className="range-row">
                  <input
                    id="calc-rate"
                    type="range"
                    min="0"
                    max="100"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                  />
                  <b>{rate}%</b>
                </div>
                {!calcOK ? (
                  <p className="error">
                    수강료를 1~9,000,000원의 정수로 입력해 주세요.
                  </p>
                ) : (
                  <div className="calc-results" aria-live="polite">
                    <div>
                      <span>예상 무상지원</span>
                      <b>−{won(Math.floor((+calc * +rate) / 100))}</b>
                    </div>
                    <div>
                      <span>남은 금액</span>
                      <strong>
                        {won(+calc - Math.floor((+calc * +rate) / 100))}
                      </strong>
                    </div>
                  </div>
                )}
                <button
                  className="button primary full"
                  onClick={() => {
                    if (!calcOK) {
                      document.getElementById("calc-amount")?.focus();
                      return;
                    }
                    if (t.paid || s.agreed) {
                      setModal("calc-replace");
                      return;
                    }
                    setS({
                      ...sample(),
                      form: { ...sample().form, amount: calc },
                      rate: +rate,
                    });
                    navigate("apply");
                  }}
                >
                  이 금액으로 체험하기 <ArrowRight size={18} />
                </button>
                <small>
                  예시 과정에 금액을 적용합니다. 실제 청구서 내용은 직접 입력해
                  주세요.
                </small>
              </div>
            </div>
          </section>
          <section className="faq-section" id="faq">
            <div className="container faq-layout">
              <div>
                <Tag>궁금한 점을 먼저</Tag>
                <h2>
                  시작 전에,
                  <br />
                  확인해 보세요.
                </h2>
                <div className="faq-sprout">
                  <Sprout size={100} />
                </div>
              </div>
              <div>
                {faqs.map(([q, a], i) => (
                  <div className="faq-item" key={q}>
                    <h3>
                      <button
                        aria-expanded={faq === i}
                        aria-controls={"faq-" + i}
                        onClick={() => setFaq(faq === i ? -1 : i)}
                      >
                        {q}
                        <Plus
                          className={faq === i ? "rotated" : ""}
                          size={20}
                        />
                      </button>
                    </h3>
                    <div id={"faq-" + i} hidden={faq !== i}>
                      <p>{a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="closing">
            <Tag>한 걸음 먼저, 배움으로</Tag>
            <h2>
              준비한 마음이
              <br />
              수강료 앞에서 멈추지 않도록.
            </h2>
            <button className="button primary" onClick={() => begin()}>
              선배움 체험하기 <ArrowRight size={18} />
            </button>
          </section>
        </main>
      ) : (
        <main className="application container">
          <aside>
            <Tag>나의 배움을 잇는 여정</Tag>
            <h1>
              배움까지,
              <br />한 걸음씩.
            </h1>
            <ol className="steps">
              {steps.map((name, i) => (
                <li key={name}>
                  <button
                    aria-current={s.step === i + 1 ? "step" : undefined}
                    className={s.step === i + 1 ? "current" : ""}
                    onClick={() => goStep(i + 1)}
                  >
                    <span>
                      {s.maxStep > i + 1 ? (
                        <Check size={18} />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    <div>
                      <b>{name}</b>
                      <small>{descriptions[i]}</small>
                    </div>
                  </button>
                </li>
              ))}
            </ol>
            <div className="journey-note">
              <Sprout />
              <p>
                승인은 예약,
                <br />
                <b>지급된 만큼만 채무로.</b>
              </p>
              <small>
                월 단위 지급은 2단계 제안 기능을 포함한 미래 체험입니다.
              </small>
            </div>
            <button className="text-button" onClick={() => setModal("reset")}>
              처음부터 다시 체험
            </button>
          </aside>
          <section className="workspace">
            <div className="workspace-top">
              <span>STEP {String(s.step).padStart(2, "0")} / 04</span>
              <span>입력과 진행 자동 저장</span>
            </div>
            {notice && s.step !== 2 && (
              <div role="status" className="notice">
                {notice}
              </div>
            )}
            {s.step === 1 && (
              <>
                <h2>
                  영수증이 없어도
                  <br />
                  신청할 수 있어요
                </h2>
                <p className="muted">
                  기관이 발급한 결제 전 청구서를 준비해 주세요.
                </p>
                <div className="example-bar">
                  <span>
                    <FileText size={20} /> 청구서가 없어도 체험할 수 있어요
                  </span>
                  <button
                    className="button white small"
                    onClick={() => {
                      setS(sample());
                      setErrors({});
                      setAttached(false);
                      setPreview("");
                    }}
                  >
                    예시 청구서 불러오기
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    next();
                  }}
                  noValidate
                >
                  <div className="form-grid">
                    {field("institution", "교육기관")}
                    {field("course", "과정명")}
                    {field("months", "수강 기간 (개월)", "number")}
                    {field("start", "개강일", "date")}
                    <div className="span-2">
                      {field("amount", "청구 금액 (원)")}
                    </div>
                    <div className="span-2">
                      {field("info", "기관 확인 정보 및 수납 정보")}
                    </div>
                    <div className="field span-2">
                      <label htmlFor="route">수납 경로</label>
                      <select
                        id="route"
                        value={s.form.route}
                        onChange={(e) => edit("route", e.target.value)}
                        aria-describedby="route-description"
                      >
                        <option value="card">내일배움카드 본인부담금</option>
                        <option value="direct">일반 과정</option>
                      </select>
                      <p id="route-description" className="field-help">
                        제안 경로: {path}
                        {s.form.route === "card"
                          ? " · 기관 직접 수납은 협의 과제입니다."
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="upload">
                    <label htmlFor="file">
                      <FileText /> 청구서 파일 선택 · 교체
                    </label>
                    <input
                      id="file"
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf"
                      onChange={(e) => fileChange(e.target.files?.[0])}
                      aria-describedby="file-help file-error"
                    />
                    <small id="file-help">
                      PNG / JPG / PDF · 최대 5MB · 자동 추출 없이 직접
                      입력합니다.
                    </small>
                    {s.file && (
                      <div className="file-info">
                        {preview && (
                          <img src={preview} alt="첨부한 청구서 미리보기" />
                        )}
                        <div>
                          <b>{s.file.name}</b>
                          <small>
                            {s.file.type} · {(s.file.size / 1024).toFixed(1)} KB
                          </small>
                          <small>
                            {s.file.example
                              ? "예시 데이터입니다. 실제 문서 분석 결과가 아닙니다."
                              : attached
                                ? "로컬 첨부 완료 · 서버로 전송하지 않습니다."
                                : "파일 정보만 복원됨 · 진행하려면 재첨부가 필요해요."}
                          </small>
                        </div>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label="청구서 삭제"
                          onClick={() => {
                            setS({ ...invalidate(s), file: null });
                            setPreview("");
                            setAttached(false);
                            const input = document.getElementById(
                              "file",
                            ) as HTMLInputElement;
                            if (input) input.value = "";
                          }}
                        >
                          <X size={20} />
                        </button>
                      </div>
                    )}
                    {errors.file && (
                      <p id="file-error" className="error">
                        {errors.file}
                      </p>
                    )}
                  </div>
                  <div className="institution-check">
                    <ShieldCheck />
                    <div>
                      <b>기관 확인 · 데모 조회</b>
                      <p>
                        {s.form.institution
                          ? s.form.institution.includes("미등록")
                            ? "미등록 기관 · 등록 기관 청구서로 보완 필요"
                            : s.form.info.includes("불일치")
                              ? "금액·수납 정보 불일치 · 정정 청구서 필요"
                              : "모의 기관 등록·수납 정보 확인 가능"
                          : "기관 정보를 입력하면 모의 확인 결과를 보여드려요."}
                      </p>
                    </div>
                  </div>
                  <details className="branch-details">
                    <summary>보완이 필요한 예시도 체험하기</summary>
                    <div className="actions">
                      <button
                        type="button"
                        className="button white small"
                        onClick={() => {
                          setS({
                            ...sample(),
                            form: {
                              ...sample().form,
                              institution: "미등록 교육기관",
                            },
                          });
                          setErrors({});
                        }}
                      >
                        미등록 기관 예시
                      </button>
                      <button
                        type="button"
                        className="button white small"
                        onClick={() => {
                          setS({
                            ...sample(),
                            form: {
                              ...sample().form,
                              info: "등록 금액 불일치",
                            },
                          });
                          setErrors({});
                        }}
                      >
                        금액 불일치 예시
                      </button>
                    </div>
                  </details>
                  <button type="submit" className="button primary full">
                    무상지원 먼저 확인하기 <ArrowRight size={18} />
                  </button>
                </form>
              </>
            )}
            {s.step === 2 && (
              <>
                <Tag>빌리기 전에, 먼저 잇다</Tag>
                <h2>
                  덜 빌릴 수 있는
                  <br />
                  방법을 찾았어요
                </h2>
                <p className="muted">
                  국비 훈련과정 일치 여부와 지원 가능성을 데모로 조회합니다.
                </p>
                <fieldset className="branch-picker">
                  <legend>지원 조회 시나리오</legend>
                  {(
                    [
                      ["yes", "지원 적용 가능"],
                      ["check", "추가 확인 필요"],
                      ["no", "해당 과정 지원 없음"],
                    ] as const
                  ).map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name="branch"
                        checked={s.branch === value}
                        onChange={() => {
                          setS({
                            ...invalidate(s),
                            step: 2,
                            maxStep: 2,
                            branch: value,
                          });
                          setNotice("");
                        }}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <div
                  className={
                    "support-info " + (s.branch === "check" ? "cream" : "mint")
                  }
                >
                  <ShieldCheck />
                  <div>
                    <b>
                      {s.branch === "yes"
                        ? "국비 훈련과정 일치 · 데모 조회"
                        : s.branch === "check"
                          ? "과정 코드와 카드 자격의 추가 확인이 필요해요"
                          : "이 과정은 무상지원이 없는 것으로 가정해요"}
                    </b>
                    <p>
                      {s.branch === "no"
                        ? "확정 지원액 0원으로 진행할 수 있어요. 수납 경로는 일반 과정의 기관 직접 지급으로 변경됩니다."
                        : s.branch === "check"
                          ? "과정 코드와 지원 대상 정보를 보완한 상황을 체험해 주세요. 확인 전에는 심사 금액을 확정하지 않아요."
                          : "국민내일배움카드로 훈련비 일부를 지원받을 가능성이 있어요. 실제 자격 확인 결과는 아닙니다."}
                    </p>
                    {s.branch === "check" && (
                      <button
                        className="button white small"
                        onClick={() => {
                          setS({ ...s, branch: "yes", confirmed: false });
                          setNotice(
                            "모의 보완 확인 완료. 이제 지원 금액을 모의 확정해 주세요.",
                          );
                        }}
                      >
                        과정·자격 보완 확인 체험
                      </button>
                    )}
                  </div>
                </div>
                <div className="money-list">
                  <span className="status">
                    {s.confirmed ? "모의 확정 지원" : "예상 지원 · 미확정"}
                  </span>
                  <div>
                    <span>청구 금액</span>
                    <b>{won(+s.form.amount)}</b>
                  </div>
                  <div>
                    <span>국비 지원 {s.confirmed ? "모의 확정" : "예상"}</span>
                    <b>−{won(s.confirmed ? s.support : estimated)}</b>
                  </div>
                  <div className="total-line">
                    <span>남은 본인부담 금액</span>
                    <strong>
                      {won(
                        +s.form.amount - (s.confirmed ? s.support : estimated),
                      )}
                    </strong>
                  </div>
                </div>
                <div className="info-box">
                  <b>국민취업지원제도 관련 안내</b>
                  <p>
                    취업 상담·취업지원 서비스를 별도로 확인할 수 있어요. 이
                    안내를 수강료 지원으로 합산하거나 같은 비용을 중복 차감하지
                    않습니다.
                  </p>
                </div>
                <div className="aux-links">
                  <button onClick={() => setModal("support")}>
                    지원 제도 자세히 보기 <ArrowUpRight size={16} />
                  </button>
                  <button onClick={() => setModal("card")}>
                    카드 발급 안내 <ArrowUpRight size={16} />
                  </button>
                  <button onClick={() => setModal("work24")}>
                    고용24 안내 <ArrowUpRight size={16} />
                  </button>
                </div>
                {notice && (
                  <div
                    id="support-feedback"
                    role="status"
                    className="notice"
                    tabIndex={-1}
                  >
                    {notice}
                  </div>
                )}
                <p className="muted">
                  {s.confirmed
                    ? "지원 확인이 완료됐어요. 아래 버튼으로 모의 심사를 진행하세요."
                    : "먼저 ‘모의 지원 확인 완료’를 누른 뒤, 남은 금액만 심사 신청해 주세요."}
                </p>
                <div className="actions support-actions">
                  <button
                    className="button white"
                    onClick={() => {
                      if (s.branch === "check") {
                        setNotice(
                          "과정·자격 보완 확인 체험을 먼저 진행해 주세요.",
                        );
                        return;
                      }
                      setS({
                        ...s,
                        confirmed: true,
                        support: estimated,
                        form: {
                          ...s.form,
                          route: s.branch === "no" ? "direct" : s.form.route,
                        },
                      });
                      setNotice(
                        "지원 확인 완료 · 모의 확정 금액으로 심사를 요청할 수 있어요.",
                      );
                    }}
                  >
                    모의 지원 확인 완료 <Check size={18} />
                  </button>
                  <button
                    className="button primary"
                    onClick={review}
                    disabled={busy}
                  >
                    {busy ? "모의 심사 중…" : "남은 금액만 심사 신청"}{" "}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </>
            )}
            {s.step === 3 && (
              <>
                <Tag>모의 심사 결과</Tag>
                <h2>
                  지원 가능액과
                  <br />
                  지금 생긴 빚은 달라요
                </h2>
                <div className="approval-amounts">
                  <div>
                    <span>지원 가능액</span>
                    <strong>{won(t.approved)}</strong>
                    <small>확인된 지원을 뺀 금액</small>
                  </div>
                  <div className="mint">
                    <span>지금 생긴 빚</span>
                    <strong>{won(t.debt)}</strong>
                    <small>아직 지급하지 않았어요</small>
                  </div>
                </div>
                <p className="approval-explain">
                  승인은 지원 가능액의 예약이에요.
                  <br />
                  <b>실제 지급된 금액만 채무와 한도 사용액에 반영돼요.</b>
                </p>
                <div className="info-box">
                  <b>예정 지급 · {s.form.months}회</b>
                  <p>
                    회당 {won(s.payments[0]?.amount || 0)}
                    {s.payments.some((p) => p.amount !== s.payments[0]?.amount)
                      ? " · 원 단위 차이는 마지막 회차에서 조정"
                      : ""}
                    <br />
                    최초 지급 예정일 {s.form.start}
                  </p>
                  <b>{path}</b>
                  {s.form.route === "card" && (
                    <p>
                      내일배움카드 본인부담금 제안 경로입니다. 기관 직접 수납은
                      고용노동부와의 협의 과제입니다.
                    </p>
                  )}
                </div>
                <p className="muted">
                  실제 승인을 보장하지 않는 모의 결과입니다. 5영업일 내 통지는
                  제안 목표이며 처리 약속이 아닙니다.
                </p>
                <div className="aux-links">
                  <button onClick={() => setModal("schedule")}>
                    지급 일정 보기 <CalendarDays size={17} />
                  </button>
                  <button onClick={() => setModal("terms")}>
                    약정 내용 보기 <FileText size={17} />
                  </button>
                </div>
                <button
                  className="button primary full"
                  onClick={() => {
                    setChecks([false, false, false, false]);
                    setModal("agreement");
                  }}
                >
                  약정하고 수강 확정 <ArrowRight size={18} />
                </button>
                <button
                  className="text-button"
                  onClick={() => setModal("cancel")}
                >
                  지급 전 신청 취소
                </button>
              </>
            )}
            {s.step === 4 && (
              <>
                <Tag>
                  {s.cancelled
                    ? "지급 전 취소 완료"
                    : s.stopped
                      ? "수강 중단 · 정산"
                      : "나의 이용 현황"}
                </Tag>
                <h2>
                  쓴 만큼만,
                  <br />내 이용 현황
                </h2>
                <div className="balance-hero">
                  <span>이번 신청의 현재 채무</span>
                  <strong data-testid="debt">{won(t.debt)}</strong>
                  <span>
                    이번 신청으로 사용된 한도{" "}
                    <b data-testid="limit">{won(t.limit)}</b>
                  </span>
                </div>
                <div className="summary-grid">
                  {[
                    ["승인액", t.approved],
                    ["누적 지급액", t.paid],
                    ["미실행 예정액", t.pending],
                    ["취소된 미실행액", t.cancelled],
                    [
                      "환불 확인 중 금액",
                      s.refund === "pending" ? s.refundAmount : 0,
                    ],
                    ["확인 완료된 환불 상환액", t.repaid],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <span>{label}</span>
                      <b>{won(Number(value))}</b>
                    </div>
                  ))}
                </div>
                <h3 className="subheading">
                  지급 일정 <span className="status">가상 시계 {s.clock}</span>
                </h3>
                {scheduleView()}
                <div className="demo-controls">
                  <div>
                    <b>시연 컨트롤</b>
                    <small>실제 날짜·송금과 무관한 가상 지급입니다.</small>
                  </div>
                  <div className="actions">
                    <button
                      className="button primary small"
                      onClick={() => {
                        const n = pay(s);
                        if (n === s)
                          setNotice(
                            s.stopped || s.cancelled
                              ? "중단·취소된 신청은 추가 지급할 수 없어요. 새 체험을 시작해 주세요."
                              : "모든 회차가 지급되었어요. 중단·정산 또는 상환 일정을 확인할 수 있어요.",
                          );
                        else {
                          setS(n);
                          setNotice(
                            "다음 회차 지급 완료 · 실제 지급액만 채무에 반영했어요.",
                          );
                        }
                      }}
                    >
                      다음 회차 지급 체험
                    </button>
                    <button
                      className="button white small"
                      onClick={() => {
                        if (s.stopped || s.cancelled) {
                          setNotice(
                            "중단·취소된 신청은 지급할 수 없어요. 개강 전 상태로 새 체험을 시작해 주세요.",
                          );
                          return;
                        }
                        let n = s;
                        while (
                          n.payments.filter((p) => p.status === "지급 완료")
                            .length < Math.min(2, n.payments.length)
                        ) {
                          const next = pay(n);
                          if (next === n) break;
                          n = next;
                        }
                        setS(n);
                        setNotice(
                          "최대 첫 2회차까지 지급된 상태예요. 이미 지급한 회차는 중복 지급하지 않아요.",
                        );
                      }}
                    >
                      2개월 수강 후 상태 보기
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setModal("restart")}
                    >
                      개강 전 상태로 새 체험
                    </button>
                  </div>
                </div>
                <div className="settlement">
                  <h3>
                    {s.stopped ? "중단 후 정산" : "수강 계획이 달라졌나요?"}
                  </h3>
                  <p>
                    {s.stopped
                      ? "미지급 회차는 취소했어요. 이미 지급된 금액은 채무에 남아요."
                      : "중단하면 남은 회차는 실행하지 않아요. 이미 지급된 금액은 정산 전까지 채무에 남습니다."}
                  </p>
                  <div className="actions">
                    {!s.stopped && !s.cancelled && (
                      <button
                        className="button white"
                        onClick={() => {
                          setStopDate(
                            s.clock < s.form.start ? s.form.start : s.clock,
                          );
                          setModal("stop");
                        }}
                      >
                        수강 중단하기
                      </button>
                    )}
                    {s.stopped && t.paid > 0 && (
                      <button
                        className="button white"
                        onClick={() => {
                          if (s.refund === "done") {
                            setNotice(
                              "이미 상환 확인된 환불입니다. 중복 반영하지 않아요.",
                            );
                            return;
                          }
                          setS(refund(s));
                          setNotice(
                            "환불 확인 중입니다. 입금과 상환 확인 전에는 채무를 차감하지 않아요.",
                          );
                        }}
                      >
                        환불 {won(Math.min(100000, t.paid))} 확인 요청
                      </button>
                    )}
                    {s.refund === "pending" && (
                      <button
                        className="button primary"
                        onClick={() => setModal("refund")}
                      >
                        환불 입금·상환 확인 체험
                      </button>
                    )}
                    <button
                      className="button white"
                      onClick={() => setModal("repayment")}
                    >
                      상환 일정 보기
                    </button>
                    {!t.paid && !s.cancelled && !s.stopped && (
                      <button
                        className="text-button"
                        onClick={() => setModal("cancel")}
                      >
                        지급 전 신청 취소
                      </button>
                    )}
                  </div>
                  <small>
                    상환으로 채무가 줄어도 평생 한도 사용액은 자동 복원되지
                    않아요. 기관 사유의 한도 복원은 별도 검토 과제입니다.
                  </small>
                </div>
              </>
            )}
            {s.step > 1 && s.step < 4 && (
              <button
                className="text-button back-button"
                onClick={() => goStep(s.step - 1)}
              >
                ← 이전 단계 수정
              </button>
            )}
          </section>
        </main>
      )}
      <footer>
        <div className="container">
          <div className="footer-brand">
            <BookOpen /> 선배움.
          </div>
          <p>청구서로 신청하고, 무상지원부터 확인하는 청년 수강료 지원 제안</p>
          <small>
            2026 서민금융진흥원 대국민 혁신 아이디어 공모전 제안
            <br />
            공식 금융 서비스가 아닙니다. 모든 조회·심사·약정·지급은 가상
            체험입니다.
          </small>
          <button className="text-button" onClick={() => setModal("reset")}>
            데모 초기화
          </button>
        </div>
      </footer>
      {modal && (
        <Modal
          title={
            (
              {
                agreement: "지급 일정과 약정 확인",
                terms: "약정 내용",
                schedule: "나의 지급 일정",
                stop: "수강 중단 확인",
                refund: "환불 입금·상환 확인",
                repayment: "체험용 상환 일정",
                support: "무상지원부터 확인해요",
                card: "국민내일배움카드 발급 안내",
                work24: "고용24 공식 사이트 안내",
                cancel: "지급 전 신청을 취소할까요?",
                restart: "개강 전 상태로 새 체험",
                locked: "이미 지급된 체험입니다",
                reset: "데모를 초기화할까요?",
              } as Record<string, string>
            )[modal] || "새 체험을 시작할까요?"
          }
          close={() => setModal("")}
        >
          {(modal === "agreement" || modal === "terms") && (
            <>
              <p>
                공모전 제안에 대한 가상 약정입니다. 실제 계약이나 금융 거래는
                발생하지 않습니다.
              </p>
              {scheduleView()}
              <div className="info-box">
                <b>{path}</b>
                <p>
                  {s.form.route === "card"
                    ? "카드 본인부담금은 카드 결제를 확인하는 제안 경로입니다. 기관 직접 수납은 협의 과제입니다."
                    : "협약은행이 교육기관 수납계좌로 지급하는 제안입니다."}
                </p>
                <p>
                  중단 시 미지급 회차만 취소합니다. 환불금은 은행 지정 상환
                  계좌로 반환하고, 입금·상환 확인 후 채무에서 차감합니다. 한도
                  복원은 보장하지 않습니다.
                </p>
              </div>
              {modal === "agreement" && (
                <>
                  <label className="check-row all-check">
                    <input
                      type="checkbox"
                      checked={checks.every(Boolean)}
                      onChange={(e) =>
                        setChecks(checks.map(() => e.target.checked))
                      }
                    />
                    전체 동의
                  </label>
                  {[
                    "지급 일정을 확인했습니다.",
                    "지급 경로를 확인했습니다.",
                    "수강 중단 및 환불 경로를 확인했습니다.",
                    "실제 계약이 아닌 가상 체험에 동의합니다.",
                  ].map((label, i) => (
                    <label className="check-row" key={label}>
                      <input
                        type="checkbox"
                        checked={checks[i]}
                        onChange={(e) =>
                          setChecks(
                            checks.map((v, j) =>
                              i === j ? e.target.checked : v,
                            ),
                          )
                        }
                      />
                      {label}
                    </label>
                  ))}
                  {errors.agreement && (
                    <p className="error" role="alert">
                      {errors.agreement}
                    </p>
                  )}
                  <button
                    className="button primary full"
                    onClick={() => {
                      if (!checks.every(Boolean)) {
                        setErrors({
                          ...errors,
                          agreement: "네 가지 항목을 모두 확인해 주세요.",
                        });
                        return;
                      }
                      setS({ ...s, agreed: true, step: 4, maxStep: 4 });
                      setModal("");
                      setNotice(
                        "가상 약정 완료 · 아직 지급 전이므로 현재 채무는 0원입니다.",
                      );
                    }}
                  >
                    약정 완료하고 이용 현황 보기
                  </button>
                </>
              )}
            </>
          )}
          {modal === "schedule" && (
            <>
              {scheduleView()}
              <p>
                월 단위 지급은 2단계 제안 기능입니다. 실제 지급 일정이 아닙니다.
              </p>
            </>
          )}
          {modal === "support" && (
            <>
              <h3>국민내일배움카드</h3>
              <p>
                등록 훈련과정과 신청자 자격 등을 확인한 뒤 훈련비 지원 가능성을
                안내합니다. 이 화면의 {s.rate}%는 체험용 가정이며 실제 지원
                비율이 아닙니다.
              </p>
              <h3>국민취업지원제도</h3>
              <p>
                취업지원 서비스 등은 별도로 확인합니다. 관련 안내를 수강료
                지원으로 자동 합산하지 않습니다.
              </p>
              <p>예상액이 아니라 확인된 지원액만 심사 요청액에서 차감합니다.</p>
            </>
          )}
          {modal === "card" && (
            <>
              <ol className="guide-list">
                <li>고용24에서 대상 여부와 신청 요건을 확인해요.</li>
                <li>공식 발급 절차에 따라 신청하고 심사를 받아요.</li>
                <li>카드 발급 후 해당 과정과 본인부담금을 확인해요.</li>
                <li>
                  이 제안에서는 카드 연결계좌 지정 실행 후 카드 결제를 확인해요.
                </li>
              </ol>
              <p>
                구체적인 발급 조건은 공식 안내를 확인해 주세요. 여기서는 카드
                발급 없이도 모의 확인으로 체험을 마칠 수 있어요.
              </p>
            </>
          )}
          {modal === "work24" && (
            <>
              <p>
                고용24 공식 사이트를 새 탭에서 엽니다. 이 체험의 입력 정보는
                전송하지 않으며, 체험은 여기서 계속할 수 있어요.
              </p>
              <a
                className="button primary"
                href="https://www.work24.go.kr/"
                target="_blank"
                rel="noopener noreferrer"
              >
                고용24 공식 사이트 열기 <ArrowUpRight size={18} />
              </a>
            </>
          )}
          {modal === "stop" && (
            <>
              <label className="field">
                중단 사유
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                >
                  <option>취업</option>
                  <option>진로 변경</option>
                  <option>기관 폐강</option>
                  <option>기타 개인 사유</option>
                </select>
              </label>
              <label className="field">
                중단일
                <input
                  type="date"
                  value={stopDate}
                  min={s.clock}
                  onChange={(e) => setStopDate(e.target.value)}
                />
              </label>
              <div className="money-list">
                <div>
                  <span>지급 완료 · 채무 유지</span>
                  <b>{won(t.paid)}</b>
                </div>
                <div>
                  <span>미지급 회차 · 취소 예정</span>
                  <b>{won(t.pending)}</b>
                </div>
              </div>
              <p>
                사유: {reason}. 이미 지급된 금액은 자동 환불되지 않습니다. 가상
                시계의 마지막 지급일 이후로 중단일을 선택해 주세요.
              </p>
              {errors.stop && (
                <p className="error" role="alert">
                  {errors.stop}
                </p>
              )}
              <div className="actions">
                <button className="button white" onClick={() => setModal("")}>
                  돌아가기
                </button>
                <button
                  className="button primary"
                  onClick={() => {
                    if (!stopDate || stopDate < s.clock) {
                      setErrors({
                        ...errors,
                        stop: "중단일은 가상 시계 날짜 이후로 입력해 주세요.",
                      });
                      return;
                    }
                    setS(stop(s, stopDate));
                    setModal("");
                    setNotice("수강 중단 완료 · 미지급 회차만 취소했어요.");
                  }}
                >
                  중단 확정
                </button>
              </div>
            </>
          )}
          {modal === "refund" && (
            <>
              <p>
                은행 지정 계좌에 {won(s.refundAmount)}이 입금되어 상환까지
                확인된 상황을 시연합니다.
              </p>
              <div className="money-list">
                <div>
                  <span>확인 후 현재 채무</span>
                  <b>{won(Math.max(0, t.debt - s.refundAmount))}</b>
                </div>
                <div>
                  <span>이번 신청 한도 사용액 유지</span>
                  <b>{won(t.limit)}</b>
                </div>
              </div>
              <button
                className="button primary full"
                onClick={() => {
                  setS(refund(s, true));
                  setModal("");
                  setNotice(
                    "입금·상환 확인 완료 · 채무만 줄었고 한도 사용액은 유지돼요.",
                  );
                }}
              >
                상환 확인 완료
              </button>
            </>
          )}
          {modal === "repayment" && (
            <>
              <p>
                현재 원금 {won(t.debt)}을 4회로 나눈 <b>체험용 원금 일정</b>
                입니다. 이자·보증료·거치기간은 계산하지 않으며 실제 상품
                조건이나 납부 고지가 아닙니다.
              </p>
              {schedule(t.debt, 4, s.clock).map((p, i) => (
                <div className="repayment-row" key={i}>
                  <span>
                    예시 {i + 1}회 · {p.date}
                  </span>
                  <b>{won(p.amount)}</b>
                </div>
              ))}
              <p>
                실제 상환 조건은 향후 보증·은행 약정에 따라 정해져야 합니다.
              </p>
            </>
          )}
          {modal === "cancel" && (
            <>
              <p>
                미실행 회차를 모두 취소합니다. 지급 전이므로 현재 채무와 이번
                신청 한도 사용액은 모두 0원입니다.
              </p>
              <button
                className="button primary full"
                onClick={() => {
                  if (t.paid) {
                    setModal("");
                    setNotice(
                      "이미 지급되어 지급 전 취소가 불가능해요. 수강 중단을 이용해 주세요.",
                    );
                    return;
                  }
                  setS({
                    ...stop(s, s.clock),
                    cancelled: true,
                    step: 4,
                    maxStep: 4,
                  });
                  setModal("");
                  setNotice(
                    "지급 전 취소 완료 · 채무 0원, 이번 신청 한도 사용액 0원",
                  );
                }}
              >
                신청 취소 확정
              </button>
            </>
          )}
          {[
            "reset",
            "replace-example",
            "replace-empty",
            "calc-replace",
            "locked",
            "restart",
          ].includes(modal) && (
            <>
              <p>
                {modal === "locked"
                  ? "지급 이력을 유지하기 위해 상위 입력을 수정할 수 없어요. 새 체험을 시작하면 새로운 신청을 입력할 수 있습니다."
                  : modal === "restart"
                    ? "같은 신청·지원·약정을 유지한 새 시나리오에서 지급과 정산 이력을 초기화합니다."
                    : "현재 체험의 입력과 진행을 초기화합니다. 다른 앱의 저장 데이터는 삭제하지 않습니다."}
              </p>
              <div className="actions">
                <button className="button white" onClick={() => setModal("")}>
                  돌아가기
                </button>
                <button
                  className="button primary"
                  onClick={() => {
                    if (modal === "restart") {
                      setS({
                        ...s,
                        payments: schedule(
                          t.approved,
                          +s.form.months,
                          s.form.start,
                        ),
                        agreed: true,
                        stopped: false,
                        cancelled: false,
                        refund: "none",
                        refundAmount: 0,
                        clock: s.form.start,
                      });
                      setModal("");
                      setNotice("개강 전 새 시나리오 · 지급액과 채무 0원");
                    } else if (modal === "calc-replace") {
                      reset();
                      setS({
                        ...sample(),
                        form: { ...sample().form, amount: calc },
                        rate: +rate,
                      });
                    } else {
                      localStorage.removeItem(KEY);
                      reset(modal === "replace-example");
                    }
                  }}
                >
                  {modal === "restart" ? "개강 전으로 초기화" : "새 체험 시작"}
                </button>
              </div>
            </>
          )}
          {![
            "agreement",
            "stop",
            "refund",
            "cancel",
            "reset",
            "replace-example",
            "replace-empty",
            "calc-replace",
            "locked",
            "restart",
          ].includes(modal) && (
            <button className="button white full" onClick={() => setModal("")}>
              확인하고 닫기
            </button>
          )}
        </Modal>
      )}
    </>
  );
}
