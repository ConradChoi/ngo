import React, { useMemo, useState } from "react";

// MVP Wireframe & Lightweight Prototype for
// 1) "내 1만원의 흐름" 인터랙티브 계산기
// 2) AI 추천 챗봇(3문항 → 3타일 제안 → 결제 버튼)
// - 단일 파일, Tailwind 기반, 외부 API 없이 동작하는 더미 데이터/로직

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}

function Pill({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-sm border transition ${
        active ? "bg-black text-white border-black" : "bg-white text-gray-700 border-gray-300 hover:border-black"
      }`}
    >
      {label}
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-lg font-semibold">{value}</span>
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-gray-200 my-6" />;
}

// ---------- 1) "내 1만원의 흐름" 계산기 ----------

type Basis = "총지출 대비" | "기부금 대비" | "개인기부 대비";

const BASIS_PRESETS: Record<Basis, { program: number; fundraising: number; admin: number }> = {
  "총지출 대비": { program: 0.81, fundraising: 0.17, admin: 0.02 },
  "기부금 대비": { program: 0.76, fundraising: 0.22, admin: 0.02 }, // 예시치(설명용)
  "개인기부 대비": { program: 0.73, fundraising: 0.25, admin: 0.02 }, // 예시치(설명용)
};

function Currency({ amount }: { amount: number }) {
  const formatted = amount.toLocaleString("ko-KR");
  return <>{formatted}원</>;
}

function FlowBar({ program, fundraising, admin }: { program: number; fundraising: number; admin: number }) {
  const total = program + fundraising + admin;
  return (
    <div className="w-full bg-gray-100 rounded-xl overflow-hidden h-5 flex ring-1 ring-gray-200">
      <div className="bg-gray-900 h-5" style={{ width: `${(program / total) * 100}%` }} title="사업비" />
      <div className="bg-gray-400 h-5" style={{ width: `${(fundraising / total) * 100}%` }} title="모금/후원개발" />
      <div className="bg-gray-200 h-5" style={{ width: `${(admin / total) * 100}%` }} title="일반관리" />
    </div>
  );
}

function TenThousandFlow() {
  const [basis, setBasis] = useState<Basis>("총지출 대비");
  const [amount, setAmount] = useState(10000);

  const weights = BASIS_PRESETS[basis];
  const breakdown = useMemo(() => {
    const program = Math.round(amount * weights.program);
    const fundraising = Math.round(amount * weights.fundraising);
    const admin = Math.round(amount * weights.admin);
    return { program, fundraising, admin };
  }, [amount, weights]);

  const programUse = [
    { label: "급식 지원(1식)", unit: 4500 },
    { label: "교과서/학습자료(권)", unit: 8000 },
    { label: "심리치료(세션)", unit: 30000 },
  ];

  const estimates = programUse.map((u) => ({ ...u, count: Math.floor(breakdown.program / u.unit) }));

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="내 1만원의 흐름 (MVP)"
        subtitle="기준(산식)을 바꿔보며, 내 후원금이 어디로 배분되는지 직관적으로 확인합니다."
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {(Object.keys(BASIS_PRESETS) as Basis[]).map((b) => (
          <Pill key={b} label={b} active={basis === b} onClick={() => setBasis(b)} />
        ))}
      </div>

      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-4">
        <div className="flex items-center gap-4">
          <label className="text-sm text-gray-600 w-28">후원금액</label>
          <input
            type="range"
            min={1000}
            max={100000}
            step={1000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full"
          />
          <div className="w-32 text-right font-semibold">
            <Currency amount={amount} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <FlowBar
          program={breakdown.program}
          fundraising={breakdown.fundraising}
          admin={breakdown.admin}
        />
        <div className="flex flex-wrap gap-6 text-sm">
          <Stat label="사업비(Program)" value={`${((weights.program) * 100).toFixed(0)}% → ` + `${breakdown.program.toLocaleString()}원`} />
          <Stat label="모금·후원개발(FR)" value={`${((weights.fundraising) * 100).toFixed(0)}% → ` + `${breakdown.fundraising.toLocaleString()}원`} />
          <Stat label="일반관리(Admin)" value={`${((weights.admin) * 100).toFixed(0)}% → ` + `${breakdown.admin.toLocaleString()}원`} />
        </div>
      </div>

      <Divider />

      <div className="grid md:grid-cols-3 gap-4">
        {estimates.map((e) => (
          <div key={e.label} className="border rounded-xl p-4 bg-white">
            <div className="text-xs text-gray-500 mb-1">사업비 가상환산</div>
            <div className="font-semibold">{e.label}</div>
            <div className="text-sm text-gray-600 mt-1">단가: <Currency amount={e.unit} /></div>
            <div className="mt-2 text-xl font-bold">≈ {e.count}회</div>
            <div className="text-xs text-gray-400 mt-1">* 안내용 가상 수치입니다.</div>
          </div>
        ))}
      </div>

      <div className="text-xs text-gray-500 mt-4">
        ※ 본 화면은 산식 시연용 MVP입니다. 실제 배분율/단가는 공시 지표와 프로그램별 단가에 맞춰 연결됩니다.
      </div>
    </div>
  );
}

// ---------- 2) AI 추천 챗봇(3문항 → 3타일 제안) ----------

type Topic = "국내 학대·위기아동" | "국내 빈곤·발달" | "국제 보건/영양" | "국제 교육" | "긴급구호";

const RECOMMENDATIONS: Record<Topic, { title: string; blurb: string; tag: string }[]> = {
  "국내 학대·위기아동": [
    { title: "아동보호 전담센터 심리회복", blurb: "학대 피해 아동의 심리치료 세션을 지원합니다.", tag: "정기 1만원~" },
    { title: "쉼터 생필품 키트", blurb: "긴급 보호 쉼터에 생필품을 제공합니다.", tag: "일시 2만원~" },
    { title: "보호자 상담 프로그램", blurb: "가정 회복을 위한 보호자 상담을 돕습니다.", tag: "정기 1만원~" },
  ],
  "국내 빈곤·발달": [
    { title: "방과후 학습 지원", blurb: "기초학습·독서 코칭을 연결합니다.", tag: "정기 1만원~" },
    { title: "급식/간식 지원", blurb: "결식 우려 아동의 식사를 지원합니다.", tag: "일시 1만원~" },
    { title: "디지털 학습 기기", blurb: "온라인 학습격차 해소를 돕습니다.", tag: "일시 3만원~" },
  ],
  "국제 보건/영양": [
    { title: "영양 치료식 RUTF", blurb: "중증 영양실조 아동에 치료식을 제공합니다.", tag: "정기 1만원~" },
    { title: "모자보건 키트", blurb: "임산부·영유아 보건소에 필수 키트를 전달합니다.", tag: "일시 2만원~" },
    { title: "예방접종 캠페인", blurb: "필수 백신 접종 접근성을 높입니다.", tag: "정기 1만원~" },
  ],
  "국제 교육": [
    { title: "교과서/학습자료", blurb: "분쟁·취약국 아동의 학습 자료를 지원합니다.", tag: "일시 1만원~" },
    { title: "임시 학교 텐트", blurb: "재난 지역의 임시 학습공간을 세웁니다.", tag: "일시 5만원~" },
    { title: "교사훈련/심리사회", blurb: "교사 훈련과 심리사회 지원을 연결합니다.", tag: "정기 1만원~" },
  ],
  "긴급구호": [
    { title: "긴급 식수/위생", blurb: "재난 발생 즉시 식수·위생 키트를 제공합니다.", tag: "일시 1만원~" },
    { title: "응급 의료 보급", blurb: "현장 의료팀과 응급물품을 지원합니다.", tag: "일시 3만원~" },
    { title: "보호공간 설치", blurb: "아동 안전공간(CFS)을 마련합니다.", tag: "정기 1만원~" },
  ],
};

function ChatStep({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">{index}</div>
        <div className="font-semibold">{title}</div>
      </div>
      {children}
    </div>
  );
}

function Chip({ selected, label, onClick }: { selected?: boolean; label: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full border text-sm transition ${
        selected ? "bg-black text-white border-black" : "bg-white text-gray-700 border-gray-300 hover:border-black"
      }`}
    >
      {label}
    </button>
  );
}

function RecommendationCard({ title, blurb, tag }: { title: string; blurb: string; tag: string }) {
  return (
    <div className="p-4 border rounded-xl bg-white flex flex-col justify-between">
      <div>
        <div className="text-sm text-gray-500">추천 프로그램</div>
        <div className="mt-1 font-semibold text-lg">{title}</div>
        <p className="text-sm text-gray-600 mt-1">{blurb}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs px-2 py-1 rounded bg-gray-100 border">{tag}</span>
        <button className="px-3 py-1.5 rounded-xl bg-black text-white text-sm">바로 후원</button>
      </div>
    </div>
  );
}

function AiRecommendChatbot() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [region, setRegion] = useState<string>("");
  const [budget, setBudget] = useState<number>(10000);

  const allTopics: Topic[] = [
    "국내 학대·위기아동",
    "국내 빈곤·발달",
    "국제 보건/영양",
    "국제 교육",
    "긴급구호",
  ];

  const selections = useMemo(() => {
    // 간단한 룰베이스: 가장 먼저 선택한 주제를 우선 추천
    const key = topics[0] || "국내 학대·위기아동";
    const pool = RECOMMENDATIONS[key];
    return pool.slice(0, 3);
  }, [topics]);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="AI 후원 추천 (MVP)"
        subtitle="3문항에 답하면, 나에게 맞는 2~3개의 후원 제안을 바로 보여줍니다."
      />

      <div className="grid md:grid-cols-3 gap-4">
        <ChatStep index={1} title="관심 주제를 선택해주세요 (1~2개)">
          <div className="flex flex-wrap gap-2">
            {allTopics.map((t) => (
              <Chip
                key={t}
                label={t}
                selected={topics.includes(t)}
                onClick={() =>
                  setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
                }
              />
            ))}
          </div>
        </ChatStep>

        <ChatStep index={2} title="선호 지역">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full border rounded-lg p-2"
          >
            <option value="">선택 없음</option>
            <option value="국내(대한민국)">국내(대한민국)</option>
            <option value="아시아">아시아</option>
            <option value="아프리카">아프리카</option>
            <option value="중동/북아프리카">중동/북아프리카</option>
            <option value="세계 어디든">세계 어디든</option>
          </select>
          <p className="text-xs text-gray-500 mt-2">* 실제 서비스에서는 캠페인/현장과 연결됩니다.</p>
        </ChatStep>

        <ChatStep index={3} title="월 예산(원)">
          <input
            type="range"
            min={5000}
            max={100000}
            step={5000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full"
          />
          <div className="text-right font-semibold mt-2">{budget.toLocaleString()}원</div>
        </ChatStep>
      </div>

      <Divider />

      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-gray-600">
          추천 사유: <span className="font-medium">{topics[0] ? topics[0] : "관심 주제 기본값"}</span>
          {region && ` · 지역 선호: ${region}`} · 예산: {budget.toLocaleString()}원
        </div>
        <button
          onClick={() => { setTopics([]); setRegion(''); setBudget(10000); }}
          className="px-3 py-1.5 rounded-xl border text-sm hover:border-black"
        >질문 다시하기</button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {selections.map((rec) => (
          <RecommendationCard key={rec.title} {...rec} />
        ))}
      </div>

      <div className="text-xs text-gray-500 mt-4">
        ※ 본 화면은 추천 흐름 시연용 MVP입니다. 실제 추천은 캠페인 메타데이터·후원자 선호도를 학습하여 설명 가능한(why) 근거와 함께 제공됩니다.
      </div>
    </div>
  );
}

// ---------- 3) AI 상담 챗봇(RAG 기반) ----------

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

const KNOWLEDGE_BASE = {
  "후원금 사용처": "후원금은 사업비(81%), 모금/후원개발(17%), 일반관리(2%)로 배분됩니다.",
  "사업비 세부내용": "사업비는 급식지원, 교육지원, 의료지원, 긴급구호 등 아동보호 프로그램에 사용됩니다.",
  "투명성 공시": "매년 연례보고서와 공시자료를 통해 후원금 사용내역을 투명하게 공개합니다.",
  "정기후원 혜택": "정기후원자는 프로그램 현장 방문, 후원자 모임, 연례보고서 수신 등의 혜택이 있습니다.",
  "세제혜택": "기부금 영수증 발급으로 소득세법상 기부금 소득공제 혜택을 받을 수 있습니다."
};

const FAQ_RESPONSES = {
  "후원금액": {
    question: "후원금액",
    answer: "후원금액은 1만원부터 시작하여 자유롭게 설정하실 수 있습니다. 정기후원의 경우 월 1만원, 3만원, 5만원, 10만원 중 선택하실 수 있어요.",
    followUp: "어떤 금액으로 후원을 시작하고 싶으신가요?"
  },
  "후원방법": {
    question: "후원방법",
    answer: "신용카드, 계좌이체, 간편결제(카카오페이, 네이버페이) 등 다양한 방법으로 후원하실 수 있습니다. 정기후원과 일시후원 모두 가능해요.",
    followUp: "어떤 방법으로 후원하시겠어요?"
  },
  "후원금 사용": {
    question: "후원금 사용",
    answer: "후원금은 사업비 81%, 모금/후원개발 17%, 일반관리 2%로 투명하게 배분됩니다. 사업비는 급식지원, 교육지원, 의료지원, 긴급구호 등에 사용돼요.",
    followUp: "더 자세한 사용처를 알고 싶으시거나 후원을 시작하고 싶으시면 말씀해 주세요!"
  },
  "정기후원": {
    question: "정기후원",
    answer: "정기후원은 매월 자동으로 후원금이 이체되어 지속적인 아동보호 활동을 지원합니다. 현장 방문, 후원자 모임, 연례보고서 수신 등의 혜택이 있어요.",
    followUp: "정기후원을 시작해보시겠어요?"
  },
  "세제혜택": {
    question: "세제혜택",
    answer: "기부금 영수증을 발급해드려 소득세법상 기부금 소득공제 혜택을 받으실 수 있습니다. 연말정산 시 활용하실 수 있어요.",
    followUp: "영수증 발급과 함께 후원을 시작해보시겠어요?"
  }
};

const DONATION_FLOW_RESPONSES = {
  "후원시작": "후원을 시작하고 싶으시군요! 어떤 방식으로 후원하시겠어요?",
  "정기후원": "정기후원을 선택해주셔서 감사합니다! 월 1만원부터 시작하실 수 있어요. 금액을 선택해주세요.",
  "일시후원": "일시후원을 선택해주셔서 감사합니다! 원하시는 금액을 말씀해 주세요.",
  "금액선택": "좋은 선택이에요! 이제 결제방법을 선택해주세요. 신용카드, 계좌이체, 간편결제 중 어떤 것을 선호하시나요?",
  "결제완료": "후원이 완료되었습니다! 아동들의 미래를 위해 함께해주셔서 진심으로 감사합니다. 후원자님의 소중한 마음이 전해질 거예요."
};

function AiConsultChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: '안녕하세요! 세이브더칠드런 AI 상담봇입니다. 후원금 사용처, 투명성, 혜택 등에 대해 궁금한 점이 있으시면 언제든 물어보세요!',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [donationFlow, setDonationFlow] = useState<string | null>(null);
  const [showDonationOptions, setShowDonationOptions] = useState(false);

  const handleSendMessage = async (overrideText?: string) => {
    const text = overrideText ?? inputValue;
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // RAG 기반 응답 시뮬레이션
    setTimeout(() => {
      const response = generateRAGResponse(text);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const generateRAGResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();
    
    // FAQ 응답 우선 처리
    for (const [key, faq] of Object.entries(FAQ_RESPONSES)) {
      if (lowerQuery.includes(key.toLowerCase())) {
        setDonationFlow('faq');
        return `${faq.answer}\n\n${faq.followUp}`;
      }
    }
    
    // 후원 시작 관련 키워드 감지
    if (lowerQuery.includes('후원') && (lowerQuery.includes('시작') || lowerQuery.includes('하고') || lowerQuery.includes('하고싶'))) {
      setDonationFlow('start');
      setShowDonationOptions(true);
      return DONATION_FLOW_RESPONSES["후원시작"];
    }
    
    // 정기후원/일시후원 선택
    if (lowerQuery.includes('정기후원') || lowerQuery.includes('정기')) {
      setDonationFlow('regular');
      return DONATION_FLOW_RESPONSES["정기후원"];
    }
    
    if (lowerQuery.includes('일시후원') || lowerQuery.includes('일시') || lowerQuery.includes('한번')) {
      setDonationFlow('one-time');
      return DONATION_FLOW_RESPONSES["일시후원"];
    }
    
    // 금액 선택
    if (lowerQuery.includes('만원') || lowerQuery.includes('원') || /\d+/.test(query)) {
      if (donationFlow) {
        setDonationFlow('amount');
        return DONATION_FLOW_RESPONSES["금액선택"];
      }
    }
    
    // 결제 방법 선택
    if (lowerQuery.includes('신용카드') || lowerQuery.includes('계좌이체') || lowerQuery.includes('카카오페이') || lowerQuery.includes('네이버페이')) {
      if (donationFlow) {
        setDonationFlow('payment');
        return DONATION_FLOW_RESPONSES["결제완료"];
      }
    }
    
    // 기본 지식베이스 검색
    for (const [key, value] of Object.entries(KNOWLEDGE_BASE)) {
      if (lowerQuery.includes(key.toLowerCase())) {
        return `${value}\n\n추가로 궁금한 점이 있으시면 언제든 말씀해 주세요!`;
      }
    }
    
    return "죄송합니다. 해당 질문에 대한 정확한 답변을 찾지 못했습니다. 더 구체적으로 질문해 주시거나, 고객센터(1588-1588)로 문의해 주세요.";
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="AI 상담 챗봇 (RAG 기반)"
        subtitle="후원금 사용처, 투명성, 혜택 등에 대해 실시간으로 질문하고 답변받으세요."
      />

      <div className="bg-gray-50 rounded-xl p-4 h-96 overflow-y-auto mb-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-black text-white'
                    : 'bg-white border border-gray-200'
                }`}
              >
                <div className="text-sm whitespace-pre-line">{message.content}</div>
                <div className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString('ko-KR', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 px-4 py-2 rounded-2xl">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 후원 옵션 표시 */}
      {showDonationOptions && (
        <div className="bg-blue-50 rounded-xl p-4 mb-4">
          <h4 className="font-semibold text-blue-800 mb-3">후원 방식 선택</h4>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleSendMessage('정기후원')}
              className="p-3 bg-white border border-blue-200 rounded-lg hover:border-blue-400 text-sm"
            >
              <div className="font-medium">정기후원</div>
              <div className="text-xs text-gray-600">매월 자동 후원</div>
            </button>
            <button
              onClick={() => handleSendMessage('일시후원')}
              className="p-3 bg-white border border-blue-200 rounded-lg hover:border-blue-400 text-sm"
            >
              <div className="font-medium">일시후원</div>
              <div className="text-xs text-gray-600">한 번 후원</div>
            </button>
          </div>
        </div>
      )}

      {/* FAQ 빠른 질문 버튼 */}
      <div className="mb-4">
        <h4 className="text-sm font-medium mb-2">자주 묻는 질문</h4>
        <div className="flex flex-wrap gap-2">
          {Object.keys(FAQ_RESPONSES).map((key) => (
            <button
              key={key}
              onClick={() => handleSendMessage(FAQ_RESPONSES[key as keyof typeof FAQ_RESPONSES].question)}
              className="px-3 py-1 bg-gray-100 border border-gray-300 rounded-full text-xs hover:bg-gray-200"
            >
              {FAQ_RESPONSES[key as keyof typeof FAQ_RESPONSES].question}
            </button>
          ))}
          <button
            onClick={() => handleSendMessage('후원 시작하고 싶어요')}
            className="px-3 py-1 bg-black text-white border border-black rounded-full text-xs hover:bg-gray-800"
          >
            후원 시작하기
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="궁금한 점을 입력하세요..."
          className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputValue.trim() || isTyping}
          className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          전송
        </button>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        ※ 본 챗봇은 RAG(Retrieval-Augmented Generation) 기반으로 구축된 시연용 MVP입니다. 
        실제 서비스에서는 더 풍부한 지식베이스와 고도화된 AI 모델을 활용합니다.
        <br />
        💡 <strong>팁:</strong> "후원금액", "후원방법", "정기후원" 등 자주 묻는 질문을 클릭하거나, "후원 시작하고 싶어요"라고 말씀해 보세요!
      </div>
    </div>
  );
}

// ---------- 4) AI 챗봇 + 간편결제 연동 ----------

type PaymentMethod = 'card' | 'bank' | 'kakao' | 'naver';

const PAYMENT_METHODS = {
  card: { name: '신용카드', icon: '💳' },
  bank: { name: '계좌이체', icon: '🏦' },
  kakao: { name: '카카오페이', icon: '💛' },
  naver: { name: '네이버페이', icon: '💚' }
};

function AiChatbotWithPayment() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: '안녕하세요! 세이브더칠드런 AI 상담봇입니다. 후원에 대해 궁금한 점이 있으시거나 바로 후원하고 싶으시면 말씀해 주세요!',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(10000);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // 결제 관련 키워드 감지
    setTimeout(() => {
      let response = '';
      if (inputValue.includes('후원') || inputValue.includes('기부') || inputValue.includes('결제')) {
        response = '후원에 관심을 가져주셔서 감사합니다! 아래에서 금액과 결제방법을 선택해 주세요.';
        setShowPayment(true);
      } else {
        response = '후원에 대해 궁금한 점이 있으시면 언제든 말씀해 주세요. 바로 후원하고 싶으시면 "후원하고 싶어요"라고 말씀해 주세요!';
      }
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handlePayment = () => {
    alert(`결제 시뮬레이션\n금액: ${selectedAmount.toLocaleString()}원\n결제방법: ${PAYMENT_METHODS[selectedMethod].name}\n\n실제 서비스에서는 안전한 PG사 연동으로 결제가 진행됩니다.`);
    setShowPayment(false);
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="AI 챗봇 + 간편결제 연동"
        subtitle="AI와 대화하며 궁금한 점을 해결하고, 바로 후원까지 한 번에 완료하세요."
      />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 채팅 영역 */}
        <div>
          <div className="bg-gray-50 rounded-xl p-4 h-80 overflow-y-auto mb-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-black text-white'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <div className="text-sm">{message.content}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString('ko-KR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 px-4 py-2 rounded-2xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="궁금한 점을 입력하세요..."
              className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              전송
            </button>
          </div>
        </div>

        {/* 결제 영역 */}
        <div>
          {showPayment ? (
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-semibold mb-4">후원금액 및 결제방법 선택</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">후원금액</label>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min={5000}
                      max={100000}
                      step={5000}
                      value={selectedAmount}
                      onChange={(e) => setSelectedAmount(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="text-right font-semibold">{selectedAmount.toLocaleString()}원</div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">결제방법</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(PAYMENT_METHODS).map(([key, method]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedMethod(key as PaymentMethod)}
                        className={`p-3 rounded-lg border text-sm ${
                          selectedMethod === key
                            ? 'border-black bg-black text-white'
                            : 'border-gray-300 bg-white hover:border-black'
                        }`}
                      >
                        <div className="text-lg mb-1">{method.icon}</div>
                        <div>{method.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handlePayment}
                  className="w-full py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800"
                >
                  {selectedAmount.toLocaleString()}원 후원하기
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-4 h-80 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-4xl mb-2">💬</div>
                <div className="text-sm">AI와 대화하여 후원을 시작해보세요!</div>
                <div className="text-xs mt-2">"후원하고 싶어요"라고 말씀해 주세요</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        ※ 본 화면은 AI 챗봇과 결제 연동 시연용 MVP입니다. 실제 서비스에서는 안전한 PG사 연동과 고도화된 AI 대화 기능을 제공합니다.
      </div>
    </div>
  );
}

// ---------- 5) AI 음성비서 연동 ----------

type VoiceCommand = {
  id: string;
  text: string;
  amount?: number;
  timestamp: Date;
  status: 'listening' | 'processing' | 'completed' | 'error';
};

function AiVoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [lastResponse, setLastResponse] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // 음성 인식 시작
  const startListening = () => {
    if (isListening || isProcessing) return;
    
    setIsListening(true);
    setLastResponse('');
    
    // 음성 인식 시뮬레이션
    setTimeout(() => {
      const mockCommands = [
        "세이브더칠드런에 오늘 1만원 기부해줘",
        "세이브더칠드런에 5만원 후원하고 싶어",
        "아동보호 프로그램에 3만원 기부해줘",
        "긴급구호에 2만원 후원해줘"
      ];
      
      const randomCommand = mockCommands[Math.floor(Math.random() * mockCommands.length)];
      const amount = extractAmount(randomCommand);
      
      const newCommand: VoiceCommand = {
        id: Date.now().toString(),
        text: randomCommand,
        amount: amount,
        timestamp: new Date(),
        status: 'listening'
      };
      
      setVoiceCommands(prev => [...prev, newCommand]);
      setIsListening(false);
      setIsProcessing(true);
      
      // 처리 시뮬레이션
      setTimeout(() => {
        processVoiceCommand(newCommand);
      }, 2000);
    }, 3000);
  };

  // 금액 추출 함수
  const extractAmount = (text: string): number => {
    const amountMatch = text.match(/(\d+)만원|(\d+)원/);
    if (amountMatch) {
      if (amountMatch[1]) return parseInt(amountMatch[1]) * 10000;
      if (amountMatch[2]) return parseInt(amountMatch[2]);
    }
    return 10000; // 기본값
  };

  // 음성 명령 처리
  const processVoiceCommand = (command: VoiceCommand) => {
    const response = generateVoiceResponse(command);
    setLastResponse(response);
    setIsProcessing(false);
    setIsSpeaking(true);
    
    // 음성 합성 시뮬레이션
    setTimeout(() => {
      setIsSpeaking(false);
      setVoiceCommands(prev => 
        prev.map(cmd => 
          cmd.id === command.id 
            ? { ...cmd, status: 'completed' }
            : cmd
        )
      );
    }, 2000);
  };

  // 음성 응답 생성
  const generateVoiceResponse = (command: VoiceCommand): string => {
    const amount = command.amount || 10000;
    return `네, 세이브더칠드런에 ${amount.toLocaleString()}원을 후원해드리겠습니다. 안전한 결제로 진행하겠습니다. 감사합니다.`;
  };

  // 음성 합성 (Web Speech API 시뮬레이션)
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      speechSynthesis.speak(utterance);
    }
  };

  // 음성 합성 실행
  React.useEffect(() => {
    if (lastResponse && isSpeaking) {
      speak(lastResponse);
    }
  }, [lastResponse, isSpeaking]);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="AI 음성비서 연동"
        subtitle="음성으로 간편하게 후원하고, AI가 음성으로 응답해드립니다."
      />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 음성 인터페이스 */}
        <div>
          <div className="bg-gray-50 rounded-xl p-6 text-center">
            <div className="mb-6">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center text-4xl mb-4 transition-all duration-300 ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : isProcessing 
                    ? 'bg-yellow-500 text-white animate-spin' 
                    : isSpeaking
                      ? 'bg-green-500 text-white animate-bounce'
                      : 'bg-gray-200 text-gray-600'
              }`}>
                {isListening ? '🎤' : isProcessing ? '⚡' : isSpeaking ? '🔊' : '🎙️'}
              </div>
              
              <h3 className="text-lg font-semibold mb-2">
                {isListening ? '음성을 듣고 있습니다...' : 
                 isProcessing ? '명령을 처리 중입니다...' :
                 isSpeaking ? '음성으로 응답 중...' :
                 '음성 명령을 기다리고 있습니다'}
              </h3>
              
              <p className="text-sm text-gray-600 mb-4">
                "세이브더칠드런에 오늘 1만원 기부해줘"와 같이 말씀해 주세요
              </p>
            </div>

            <button
              onClick={startListening}
              disabled={isListening || isProcessing || isSpeaking}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                isListening || isProcessing || isSpeaking
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {isListening ? '듣는 중...' : 
               isProcessing ? '처리 중...' :
               isSpeaking ? '응답 중...' :
               '음성 명령 시작'}
            </button>
          </div>

          {/* 음성 명령 히스토리 */}
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">최근 음성 명령</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {voiceCommands.slice(-3).map((command) => (
                <div key={command.id} className="bg-white border rounded-lg p-3 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">"{command.text}"</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      command.status === 'completed' ? 'bg-green-100 text-green-700' :
                      command.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {command.status === 'completed' ? '완료' :
                       command.status === 'processing' ? '처리중' : '대기'}
                    </span>
                  </div>
                  {command.amount && (
                    <div className="text-xs text-gray-600">
                      금액: {command.amount.toLocaleString()}원
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 응답 및 결제 정보 */}
        <div>
          {lastResponse ? (
            <div className="bg-green-50 rounded-xl p-4 mb-4">
              <h4 className="font-semibold text-green-800 mb-2">AI 음성 응답</h4>
              <p className="text-green-700">{lastResponse}</p>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-4 mb-4 h-32 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-2xl mb-2">🤖</div>
                <div className="text-sm">AI가 음성으로 응답할 준비가 되었습니다</div>
              </div>
            </div>
          )}

          {/* 결제 정보 */}
          <div className="bg-blue-50 rounded-xl p-4">
            <h4 className="font-semibold text-blue-800 mb-3">음성 후원 정보</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-700">지원 결제방법:</span>
                <span className="text-blue-900">신용카드, 계좌이체</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">음성 인식:</span>
                <span className="text-blue-900">한국어 지원</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">보안:</span>
                <span className="text-blue-900">암호화 결제</span>
              </div>
            </div>
          </div>

          {/* 예시 명령어 */}
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">예시 음성 명령</h4>
            <div className="space-y-1 text-xs text-gray-600">
              <div>"세이브더칠드런에 1만원 기부해줘"</div>
              <div>"아동보호에 5만원 후원하고 싶어"</div>
              <div>"긴급구호에 3만원 기부해줘"</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        ※ 본 화면은 음성비서 연동 시연용 MVP입니다. 실제 서비스에서는 고도화된 음성 인식/합성 기술과 안전한 결제 시스템을 활용합니다.
      </div>
    </div>
  );
}

// ---------- 6) 단일 섹션 후원 페이지 ----------

type DonationType = 'regular' | 'one-time';
type DonationCategory = 
  | '가장 필요한 곳에'
  | '긴급구호/인도적자원'
  | '빨간염소보내기'
  | '기후위기대응사업'
  | '국내후원'
  | '가장 필요한 곳에(추가후원)';
type PaymentMethodSimple = 'card' | 'bank' | 'kakao' | 'naver' | 'toss';

const DONATION_CATEGORIES: DonationCategory[] = [
  '가장 필요한 곳에',
  '긴급구호/인도적자원',
  '빨간염소보내기',
  '기후위기대응사업',
  '국내후원',
  '가장 필요한 곳에(추가후원)'
];

const AMOUNT_OPTIONS = [10000, 30000, 50000, 100000];

const PAYMENT_METHODS_SIMPLE = {
  card: { name: '신용카드', icon: '💳' },
  bank: { name: '계좌이체', icon: '🏦' },
  kakao: { name: '카카오페이', icon: '💛' },
  naver: { name: '네이버페이', icon: '💚' },
  toss: { name: '토스페이', icon: '📱' }
};

function SimpleDonationForm() {
  const [donationType, setDonationType] = useState<DonationType>('one-time');
  const [selectedCategories, setSelectedCategories] = useState<DonationCategory[]>(['가장 필요한 곳에']);
  const [categoryAmounts, setCategoryAmounts] = useState<Record<DonationCategory, number>>({
    '가장 필요한 곳에': 10000,
    '긴급구호/인도적자원': 0,
    '빨간염소보내기': 0,
    '기후위기대응사업': 0,
    '국내후원': 0,
    '가장 필요한 곳에(추가후원)': 0
  });
  const [domesticSupportCount, setDomesticSupportCount] = useState<number>(1); // 국내후원 인원 수
  const [customPersonCount, setCustomPersonCount] = useState<string>(''); // 직접 입력 인원 수
  
  // 정보 입력
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [requestReceipt, setRequestReceipt] = useState(false);
  
  // 약관 동의
  const [agreeService, setAgreeService] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreePayment, setAgreePayment] = useState(false);
  const [agreeOptional, setAgreeOptional] = useState(false);
  
  // 결제수단
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodSimple>('card');
  
  const handleCategoryToggle = (category: DonationCategory) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(prev => prev.filter(c => c !== category));
      setCategoryAmounts(prev => ({ ...prev, [category]: 0 }));
      if (category === '국내후원') {
        setDomesticSupportCount(1);
        setCustomPersonCount('');
      }
    } else {
      setSelectedCategories(prev => [...prev, category]);
      if (category === '국내후원') {
        setCategoryAmounts(prev => ({ ...prev, [category]: 50000 })); // 1명 = 50,000원
        setDomesticSupportCount(1);
      } else {
        setCategoryAmounts(prev => ({ ...prev, [category]: 10000 }));
      }
    }
  };

  const handlePersonCountSelect = (count: number) => {
    setDomesticSupportCount(count);
    setCustomPersonCount('');
    setCategoryAmounts(prev => ({ ...prev, '국내후원': count * 50000 }));
  };

  const handleCustomPersonCountChange = (value: string) => {
    setCustomPersonCount(value);
    const numValue = parseInt(value.replace(/,/g, ''));
    if (!isNaN(numValue) && numValue > 0) {
      setDomesticSupportCount(numValue);
      setCategoryAmounts(prev => ({ ...prev, '국내후원': numValue * 50000 }));
    }
  };

  const handleCategoryAmountChange = (category: DonationCategory, value: string) => {
    const numValue = parseInt(value.replace(/,/g, ''));
    if (!isNaN(numValue) && numValue >= 0) {
      setCategoryAmounts(prev => ({ ...prev, [category]: numValue }));
    }
  };
  
  const finalAmount = selectedCategories.reduce((total, category) => total + categoryAmounts[category], 0);
  
  const isFormValid = donorName && donorEmail && donorPhone &&
                      agreeService && agreePrivacy && agreePayment &&
                      finalAmount >= 10000;
  
  const handleSubmit = () => {
    if (!isFormValid) {
      alert('모든 필수 항목을 입력하고 약관에 동의해주세요.');
      return;
    }
    
    const receiptInfo = requestReceipt ? '\n기부금 영수증 신청: 이메일로 발송 예정' : '\n기부금 영수증 신청: 없음';
    const categoryDetails = selectedCategories
      .filter(category => categoryAmounts[category] > 0)
      .map(category => {
        if (category === '국내후원') {
          return `  - ${category} (${domesticSupportCount}명): ${categoryAmounts[category].toLocaleString()}원`;
        }
        return `  - ${category}: ${categoryAmounts[category].toLocaleString()}원`;
      })
      .join('\n');
    
    alert(`후원이 접수되었습니다!\n\n후원 구분: ${donationType === 'regular' ? '정기후원' : '일시후원'}\n후원 종류별 금액:\n${categoryDetails}\n총 후원 금액: ${finalAmount.toLocaleString()}원\n결제수단: ${PAYMENT_METHODS_SIMPLE[selectedPayment].name}${receiptInfo}`);
  };
  
  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="후원하기"
        subtitle="모든 정보를 한 화면에서 빠르게 입력하고 후원을 완료하세요"
      />
      
      <div className="space-y-6">
        {/* 1. 후원 구분 */}
        <div>
          <label className="block text-sm font-medium mb-3">후원 구분</label>
          <div className="flex gap-3">
            <button
              onClick={() => setDonationType('regular')}
              className={`flex-1 px-4 py-3 rounded-xl border text-center transition ${
                donationType === 'regular'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-black'
              }`}
            >
              <div className="font-semibold">정기후원</div>
              <div className="text-xs mt-1 opacity-80">매월 자동 후원</div>
            </button>
            <button
              onClick={() => setDonationType('one-time')}
              className={`flex-1 px-4 py-3 rounded-xl border text-center transition ${
                donationType === 'one-time'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-black'
              }`}
            >
              <div className="font-semibold">일시후원</div>
              <div className="text-xs mt-1 opacity-80">한 번 후원</div>
            </button>
          </div>
        </div>
        
        {/* 2. 후원 종류 - 버튼 형식 선택 */}
        <div>
          <label className="block text-sm font-medium mb-3">어디에 도움이 필요하신가요?</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
            {DONATION_CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryToggle(category)}
                className={`px-4 py-3 rounded-lg border text-center transition ${
                  selectedCategories.includes(category)
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-black'
                }`}
              >
                <div className="text-sm font-medium">{category}</div>
                {selectedCategories.includes(category) && categoryAmounts[category] > 0 && (
                  <div className="text-xs mt-1 opacity-80">
                    {categoryAmounts[category].toLocaleString()}원
                  </div>
                )}
              </button>
            ))}
          </div>
          
          {/* 선택된 카테고리별 금액 선택 */}
          {selectedCategories.length > 0 && (
            <div className="space-y-4 border-t pt-4">
              {selectedCategories.map((category) => (
                <div key={category} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-semibold">{category}</div>
                    {categoryAmounts[category] > 0 && (
                      <div className="text-sm text-gray-600">
                        {category === '국내후원' 
                          ? `${domesticSupportCount}명 (${categoryAmounts[category].toLocaleString()}원)`
                          : `선택: ${categoryAmounts[category].toLocaleString()}원`
                        }
                      </div>
                    )}
                  </div>
                  
                  {/* 국내후원: 인원 수 선택 */}
                  {category === '국내후원' ? (
                    <div className="space-y-2">
                      <div className="text-xs text-gray-500 mb-2">1명당 50,000원</div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map((count) => (
                          <button
                            key={count}
                            onClick={() => handlePersonCountSelect(count)}
                            className={`px-3 py-2 rounded-lg border text-center transition text-sm ${
                              domesticSupportCount === count && !customPersonCount
                                ? 'bg-black text-white border-black'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-black'
                            }`}
                          >
                            {count}명
                          </button>
                        ))}
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={customPersonCount}
                          onChange={(e) => handleCustomPersonCountChange(e.target.value)}
                          placeholder="직접 입력 (명)"
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-sm"
                        />
                        {customPersonCount && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                            명
                          </div>
                        )}
                      </div>
                      {domesticSupportCount > 0 && (
                        <div className="text-xs text-gray-600 mt-2">
                          총 {domesticSupportCount}명 × 50,000원 = {categoryAmounts[category].toLocaleString()}원
                        </div>
                      )}
                    </div>
                  ) : (
                    /* 다른 카테고리: 금액 선택 */
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {AMOUNT_OPTIONS.map((amount) => (
                          <button
                            key={amount}
                            onClick={() => {
                              setCategoryAmounts(prev => ({ ...prev, [category]: amount }));
                            }}
                            className={`px-3 py-2 rounded-lg border text-center transition text-sm ${
                              categoryAmounts[category] === amount
                                ? 'bg-black text-white border-black'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-black'
                            }`}
                          >
                            {amount.toLocaleString()}원
                          </button>
                        ))}
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={categoryAmounts[category] === 0 || AMOUNT_OPTIONS.includes(categoryAmounts[category]) ? '' : categoryAmounts[category].toLocaleString()}
                          onChange={(e) => handleCategoryAmountChange(category, e.target.value)}
                          placeholder="직접 입력"
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-sm"
                        />
                        {categoryAmounts[category] > 0 && !AMOUNT_OPTIONS.includes(categoryAmounts[category]) && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                            원
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* 총 후원 금액 표시 */}
        {finalAmount > 0 && (
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-gray-600">총 후원 금액</div>
              <div className="font-semibold text-xl">{finalAmount.toLocaleString()}원</div>
            </div>
            {selectedCategories.filter(cat => categoryAmounts[cat] > 0).length > 0 && (
              <div className="space-y-1 text-xs text-gray-600">
                {selectedCategories
                  .filter(cat => categoryAmounts[cat] > 0)
                  .map(cat => (
                    <div key={cat} className="flex justify-between">
                      <span>
                        {cat}
                        {cat === '국내후원' && ` (${domesticSupportCount}명)`}
                      </span>
                      <span className="font-medium">{categoryAmounts[cat].toLocaleString()}원</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
        
        <Divider />
        
        {/* 4. 간단한 정보 입력 */}
        <div>
          <label className="block text-sm font-medium mb-3">간단한 정보만 입력해주세요</label>
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="이름"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                />
              </div>
              <div>
                <input
                  type="email"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  placeholder="이메일"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                />
              </div>
            </div>
            <div>
              <input
                type="tel"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                placeholder="전화번호"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
            
            {/* 기부금 영수증 신청 - 간소화 */}
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestReceipt}
                  onChange={(e) => setRequestReceipt(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black"
                />
                <span className="text-sm">기부금 영수증 신청 (세제혜택)</span>
              </label>
              
              {requestReceipt && (
                <p className="text-xs text-gray-500 mt-2">영수증은 입력하신 이메일로 발송됩니다.</p>
              )}
            </div>
          </div>
        </div>
        
        {/* 5. 약관 동의 - 간소화 */}
        <div>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={agreeService && agreePrivacy && agreePayment}
              onChange={(e) => {
                const checked = e.target.checked;
                setAgreeService(checked);
                setAgreePrivacy(checked);
                setAgreePayment(checked);
              }}
              className="mt-1 w-4 h-4 rounded border-gray-300 text-black focus:ring-black"
            />
            <span className="text-sm">
              서비스 이용약관, 개인정보 수집 및 이용, 결제대행 서비스 이용약관에 동의합니다 <span className="text-red-500">*</span>
            </span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer mt-2">
            <input
              type="checkbox"
              checked={agreeOptional}
              onChange={(e) => setAgreeOptional(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-gray-300 text-black focus:ring-black"
            />
            <span className="text-sm text-gray-600">
              마케팅 정보 수신 동의 (선택)
            </span>
          </label>
        </div>
        
        {/* 6. 결제수단 선택 - 간소화 */}
        <div>
          <label className="block text-sm font-medium mb-3">결제 방법을 선택하세요</label>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
            {Object.entries(PAYMENT_METHODS_SIMPLE).map(([key, method]) => (
              <button
                key={key}
                onClick={() => setSelectedPayment(key as PaymentMethodSimple)}
                className={`p-3 rounded-lg border text-center transition ${
                  selectedPayment === key
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-black'
                }`}
              >
                <div className="text-xl mb-1">{method.icon}</div>
                <div className="text-xs font-medium">{method.name}</div>
              </button>
            ))}
          </div>
        </div>
        
        {/* 최종 후원 버튼 - 간소화 */}
        <div className="pt-6 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold mb-2">{finalAmount.toLocaleString()}원</div>
            <div className="text-sm text-gray-600 mb-4">
              {donationType === 'regular' ? '매월 자동 후원' : '일시 후원'}
            </div>
            <button
              onClick={handleSubmit}
              disabled={!isFormValid}
              className={`w-full px-8 py-4 rounded-xl font-semibold text-lg transition ${
                isFormValid
                  ? 'bg-black text-white hover:bg-gray-800'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isFormValid ? '후원하기' : '정보를 입력해주세요'}
            </button>
            <div className="text-xs text-gray-500 mt-2">
              * 최소 후원 금액 10,000원
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Shell Layout ----------

type TabKey = 'donation' | 'flow' | 'recommend' | 'consult' | 'payment' | 'voice';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'donation', label: '후원하기' },
  { key: 'flow', label: '1만원의 흐름' },
  { key: 'recommend', label: 'AI 추천' },
  { key: 'consult', label: 'AI 상담봇' },
  { key: 'payment', label: '챗봇+결제' },
  { key: 'voice', label: '음성비서' },
];

function Shell({
  activeTab,
  onTabChange,
  children,
}: {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-10 backdrop-blur bg-white/80 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-black" />
            <div className="font-semibold">Save the Children · AI x Transparency MVP</div>
          </div>
          <div className="text-sm text-gray-500 hidden md:block">시연용</div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-black font-semibold text-black'
                    : 'border-transparent text-gray-500 hover:text-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="max-w-6xl mx-auto px-4 py-6 text-xs text-gray-500">
        © Prototype for YLIA.
      </footer>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('donation');
  return (
    <Shell activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'donation' && <SimpleDonationForm />}
      {activeTab === 'flow' && <TenThousandFlow />}
      {activeTab === 'recommend' && <AiRecommendChatbot />}
      {activeTab === 'consult' && <AiConsultChatbot />}
      {activeTab === 'payment' && <AiChatbotWithPayment />}
      {activeTab === 'voice' && <AiVoiceAssistant />}
    </Shell>
  );
}
