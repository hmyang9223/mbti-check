export interface Question {
  id: string;
  category: string;
  categoryIcon: string;
  question: string;
  optionA: string;
  optionB: string;
  axisA: string; // 왼쪽 축
  axisB: string; // 오른쪽 축
}

export const questions: Question[] = [
  // 🔹 의사결정 스타일 (집권 vs 분권)
  {
    id: "q1",
    category: "의사결정 스타일",
    categoryIcon: "⚖️",
    question: "프로젝트 최종 결정권자는?",
    optionA: "CEO/임원이 결정",
    optionB: "팀리더/현장이 결정",
    axisA: "집권",
    axisB: "분권"
  },
  {
    id: "q2",
    category: "의사결정 스타일",
    categoryIcon: "⚖️",
    question: "실패한 실험이 나왔을 때 문화는?",
    optionA: "책임 추궁 및 처벌",
    optionB: "학습 기회로 수용",
    axisA: "집권",
    axisB: "분권"
  },
  {
    id: "q3",
    category: "의사결정 스타일",
    categoryIcon: "⚖️",
    question: "예산 배정 방식은?",
    optionA: "중앙에서 통제 배분",
    optionB: "팀별 자율 결정",
    axisA: "집권",
    axisB: "분권"
  },
  
  // 🔹 혁신 vs 안정
  {
    id: "q4",
    category: "혁신 vs 안정",
    categoryIcon: "🚀",
    question: "신약 개발 접근 방식은?",
    optionA: "기존 약물 개선(안전)",
    optionB: "새로운 메커니즘 도전",
    axisA: "안정",
    axisB: "혁신"
  },
  {
    id: "q5",
    category: "혁신 vs 안정",
    categoryIcon: "🚀",
    question: "최근 프로젝트 비중은?",
    optionA: "안정적 라인확장 70%",
    optionB: "혁신적 신약 70%",
    axisA: "안정",
    axisB: "혁신"
  },
  {
    id: "q6",
    category: "혁신 vs 안정",
    categoryIcon: "🚀",
    question: "규제 대응 방식은?",
    optionA: "완벽한 준법 우선",
    optionB: "선제적 공격 전략",
    axisA: "안정",
    axisB: "혁신"
  },
  
  // 🔹 가치 우선순위
  {
    id: "q7",
    category: "가치 우선순위",
    categoryIcon: "💎",
    question: "윤리적 딜레마 상황에서는?",
    optionA: "컴플라이언스 최우선",
    optionB: "비즈니스 기회 고려",
    axisA: "원칙",
    axisB: "실용"
  },
  {
    id: "q8",
    category: "가치 우선순위",
    categoryIcon: "💎",
    question: "연구원 평가 기준은?",
    optionA: "개인 실적 달성도",
    optionB: "팀 기여도 및 협업",
    axisA: "성과",
    axisB: "관계"
  },
  {
    id: "q9",
    category: "가치 우선순위",
    categoryIcon: "💎",
    question: "핵심가치와 실제 행동의 일치도는?",
    optionA: "말과 일치 (9점 이상)",
    optionB: "실용적 판단 우선",
    axisA: "원칙",
    axisB: "실용"
  },
  
  // 🔹 관계 지향성
  {
    id: "q10",
    category: "관계 지향성",
    categoryIcon: "🤝",
    question: "프로젝트 성공 요인은?",
    optionA: "내부 부서 간 협업",
    optionB: "외부 파트너십 활용",
    axisA: "내부",
    axisB: "외부"
  },
  {
    id: "q11",
    category: "관계 지향성",
    categoryIcon: "🤝",
    question: "정보 공유 방식은?",
    optionA: "내부 순환 중심",
    optionB: "외부 네트워킹 활발",
    axisA: "내부",
    axisB: "외부"
  },
  {
    id: "q12",
    category: "관계 지향성",
    categoryIcon: "🤝",
    question: "조직 DNA는?",
    optionA: "국내 시장 집중",
    optionB: "글로벌 지향",
    axisA: "내부",
    axisB: "외부"
  }
];

export interface RadarData {
  innovation: number;
  collaboration: number;
  agility: number;
  stability: number;
  ethics: number;
  global: number;
}

export interface MBTIResult {
  type: string;
  title: string;
  description: string;
  scores: {
    axis1: { name: string; left: number; right: number; leftLabel: string; rightLabel: string };
    axis2: { name: string; left: number; right: number; leftLabel: string; rightLabel: string };
    axis3: { name: string; left: number; right: number; leftLabel: string; rightLabel: string };
    axis4: { name: string; left: number; right: number; leftLabel: string; rightLabel: string };
  };
  similarCompanies: string[];
  strengths: string[];
  warnings?: string[]; // AI 분석 시 weaknesses로 대체될 수 있음
  weaknesses?: string[]; // AI 분석 결과
  recommendation: string;
  // AI 분석 추가 필드
  companiesReason?: string;
  personalizedRecommendation?: string;
  detailedAnalysis?: string;
  analysisReason?: string;
  radarData?: RadarData;
}

export function calculateMBTI(answers: Record<string, 'A' | 'B'>): MBTIResult {
  // 4축 점수 계산
  let axis1Score = 0; // 집권(-) vs 분권(+) → J/P
  let axis2Score = 0; // 안정(-) vs 혁신(+) → S/N
  let axis3Score = 0; // 원칙(-) vs 실용(+) → T/F
  let axis4Score = 0; // 내부(-) vs 외부(+) → I/E
  
  Object.entries(answers).forEach(([qId, answer]) => {
    const question = questions.find(q => q.id === qId);
    if (!question) return;
    
    const score = answer === 'B' ? 1 : -1;
    
    if (qId <= 'q3') axis1Score += score;
    else if (qId <= 'q6') axis2Score += score;
    else if (qId <= 'q9') axis3Score += score;
    else axis4Score += score;
  });
  
  // MBTI 타입 결정 (실제 MBTI 순서: E/I - S/N - T/F - J/P)
  const type = 
    (axis4Score > 0 ? 'E' : 'I') + // E=외부지향, I=내부지향
    (axis2Score > 0 ? 'N' : 'S') + // N=혁신(iNtuition), S=안정(Sensing)
    (axis3Score > 0 ? 'F' : 'T') + // F=실용(Feeling), T=원칙(Thinking)
    (axis1Score > 0 ? 'P' : 'J');  // P=분권(Perceiving), J=집권(Judging)
  
  // 점수를 퍼센트로 변환 (3개 질문이므로 -3~3 범위)
  const toPercent = (score: number) => Math.round(((score + 3) / 6) * 100);
  
  // MBTI 표준 순서로 재정렬 (E/I - S/N - T/F - J/P)
  const scores = {
    axis1: { 
      name: "관계 지향성 (E/I)", 
      left: 100 - toPercent(axis4Score), 
      right: toPercent(axis4Score),
      leftLabel: "내부(I)",
      rightLabel: "외부(E)"
    },
    axis2: { 
      name: "혁신성 (S/N)", 
      left: 100 - toPercent(axis2Score), 
      right: toPercent(axis2Score),
      leftLabel: "안정(S)",
      rightLabel: "혁신(N)"
    },
    axis3: { 
      name: "가치관 (T/F)", 
      left: 100 - toPercent(axis3Score), 
      right: toPercent(axis3Score),
      leftLabel: "원칙(T)",
      rightLabel: "실용(F)"
    },
    axis4: { 
      name: "의사결정 (J/P)", 
      left: 100 - toPercent(axis1Score), 
      right: toPercent(axis1Score),
      leftLabel: "집권(J)",
      rightLabel: "분권(P)"
    }
  };
  
  // MBTI별 매핑 (실제 MBTI 형식: E/I-S/N-T/F-J/P)
  const mbtiMap: Record<string, Omit<MBTIResult, 'scores'>> = {
    'ENFP': {
      type: 'ENFP',
      title: '열정적 혁신가형 연구소',
      description: '외부 협력이 활발하고 혁신적이며 실용적으로 분권화된 조직',
      similarCompanies: ['Pfizer', 'Moderna'],
      strengths: ['빠른 의사결정', '외부 협업 활발', '혁신적 시도', '유연한 조직문화'],
      warnings: ['내부 통합 필요', '원칙 준수 체계 보완', '일관성 유지'],
      recommendation: '글로벌 협력 네트워크를 강화하고 혁신 파이프라인을 확대하세요'
    },
    'ENTP': {
      type: 'ENTP',
      title: '전략적 혁신가형 연구소',
      description: '외부 협력이 활발하고 혁신적이며 원칙적으로 분권화된 조직',
      similarCompanies: ['Novartis', 'Johnson & Johnson'],
      strengths: ['윤리적 혁신', '글로벌 파트너십', '원칙적 경영', '전략적 사고'],
      warnings: ['실용성 보완', '실행력 강화'],
      recommendation: '윤리적 혁신을 강점으로 ESG 중심의 글로벌 협력을 추구하세요'
    },
    'ESFP': {
      type: 'ESFP',
      title: '실용적 네트워커형 연구소',
      description: '외부 협력이 활발하고 안정적이며 실용적으로 분권화된 조직',
      similarCompanies: ['Roche', 'AbbVie'],
      strengths: ['안정적 성장', '외부 네트워크', '실용적 판단', '빠른 적응'],
      warnings: ['혁신 동력 필요', '장기 전략'],
      recommendation: '안정적 기반을 바탕으로 점진적 혁신 프로젝트를 시작하세요'
    },
    'ESTP': {
      type: 'ESTP',
      title: '능동적 실행형 연구소',
      description: '외부 협력이 활발하고 안정적이며 원칙적으로 분권화된 조직',
      similarCompanies: ['GSK', 'Sanofi'],
      strengths: ['안정적 운영', '윤리 경영', '글로벌 협력', '빠른 실행'],
      warnings: ['혁신 속도', '유연성'],
      recommendation: '안정적 기반 위에 제한적 혁신 투자를 시도하세요'
    },
    'INFP': {
      type: 'INFP',
      title: '이상주의 혁신형 연구소',
      description: '내부 중심적이고 혁신적이며 실용적으로 분권화된 조직',
      similarCompanies: ['Gilead Sciences', 'Regeneron'],
      strengths: ['내부 혁신력', '빠른 실행', '실용적 접근', '가치 중심'],
      warnings: ['외부 협력 부족', '폐쇄성', '현실성'],
      recommendation: '내부 혁신을 외부 파트너십으로 확장하여 시너지를 창출하세요'
    },
    'INTP': {
      type: 'INTP',
      title: '분석적 혁신형 연구소',
      description: '내부 중심적이고 혁신적이며 원칙적으로 분권화된 조직',
      similarCompanies: ['Biogen', 'Amgen'],
      strengths: ['윤리적 혁신', '내부 결속', '원칙 준수', '논리적 분석'],
      warnings: ['외부 협력 부족', '실행력', '소통'],
      recommendation: '원칙을 유지하면서 선택적 외부 협력을 시도하세요'
    },
    'ISFP': {
      type: 'ISFP',
      title: '조화로운 실행형 연구소',
      description: '내부 중심적이고 안정적이며 실용적으로 분권화된 조직',
      similarCompanies: ['Eli Lilly', 'Bristol Myers Squibb'],
      strengths: ['안정적 운영', '실용적 판단', '내부 효율', '조화로운 문화'],
      warnings: ['혁신 부족', '외부 개방성', '전략적 사고'],
      recommendation: '안정성을 유지하며 점진적으로 외부 네트워크를 확대하세요'
    },
    'ISTP': {
      type: 'ISTP',
      title: '효율적 실행형 연구소',
      description: '내부 중심적이고 안정적이며 원칙적으로 분권화된 조직',
      similarCompanies: ['Takeda', 'Astellas'],
      strengths: ['안정성', '원칙 준수', '내부 결속', '효율적 실행'],
      warnings: ['혁신 부족', '외부 협력', '변화 대응'],
      recommendation: '전통적 강점을 유지하며 혁신과 개방성을 점진적으로 도입하세요'
    },
    'ENFJ': {
      type: 'ENFJ',
      title: '영향력 있는 리더형 연구소',
      description: '외부 협력이 활발하고 혁신적이며 실용적으로 집권화된 조직',
      similarCompanies: ['AstraZeneca', 'Bayer'],
      strengths: ['강력한 리더십', '혁신 동력', '외부 협력', '영향력'],
      warnings: ['권한 위임', '현장 자율성', '미시관리'],
      recommendation: '강력한 리더십으로 혁신을 주도하되 현장 권한을 확대하세요'
    },
    'ENTJ': {
      type: 'ENTJ',
      title: '전략적 리더형 연구소',
      description: '외부 협력이 활발하고 혁신적이며 원칙적으로 집권화된 조직',
      similarCompanies: ['Boehringer Ingelheim', 'Novo Nordisk'],
      strengths: ['통합 혁신', '윤리 경영', '글로벌 협력', '전략적 리더십'],
      warnings: ['현장 자율성', '공감 능력'],
      recommendation: '중앙의 원칙적 혁신 전략을 현장에 효과적으로 전달하세요'
    },
    'ESFJ': {
      type: 'ESFJ',
      title: '협력적 안정형 연구소',
      description: '외부 협력이 활발하고 안정적이며 실용적으로 집권화된 조직',
      similarCompanies: ['Teva', 'Mylan'],
      strengths: ['효율적 운영', '실용적 판단', '외부 네트워크', '협력 문화'],
      warnings: ['혁신 부족', '권한 위임', '변화 대응'],
      recommendation: '효율성을 유지하며 혁신 인센티브를 도입하세요'
    },
    'ESTJ': {
      type: 'ESTJ',
      title: '체계적 관리형 연구소',
      description: '외부 협력이 활발하고 안정적이며 원칙적으로 집권화된 조직',
      similarCompanies: ['Merck KGaA', 'UCB'],
      strengths: ['안정적 운영', '원칙 준수', '글로벌 협력', '체계적 관리'],
      warnings: ['혁신 속도', '현장 자율성', '유연성'],
      recommendation: '안정성과 원칙을 유지하며 제한적 혁신을 시도하세요'
    },
    'INFJ': {
      type: 'INFJ',
      title: '비전 제시형 연구소',
      description: '내부 중심적이고 혁신적이며 실용적으로 집권화된 조직',
      similarCompanies: ['Vertex', 'Regeneron'],
      strengths: ['통합 혁신', '빠른 실행', '내부 결속', '명확한 비전'],
      warnings: ['외부 협력', '권한 위임', '개방성'],
      recommendation: '강력한 내부 혁신을 외부로 확장하여 생태계를 구축하세요'
    },
    'INTJ': {
      type: 'INTJ',
      title: '전략적 독립형 연구소',
      description: '내부 중심적이고 혁신적이며 원칙적으로 집권화된 조직',
      similarCompanies: ['Celgene', 'Alexion'],
      strengths: ['윤리적 혁신', '통합 리더십', '내부 결속', '독립적 전략'],
      warnings: ['외부 협력', '유연성', '개방성', '소통'],
      recommendation: '원칙적 혁신을 유지하며 선택적 외부 협력을 추구하세요'
    },
    'ISFJ': {
      type: 'ISFJ',
      title: '헌신적 안정형 연구소',
      description: '내부 중심적이고 안정적이며 실용적으로 집권화된 조직',
      similarCompanies: ['Takeda', 'Otsuka'],
      strengths: ['효율적 운영', '실용적 판단', '내부 효율', '헌신적 문화'],
      warnings: ['혁신 부족', '외부 협력', '권한 위임', '변화 대응'],
      recommendation: '효율성을 유지하며 혁신과 개방성을 점진적으로 도입하세요'
    },
    'ISTJ': {
      type: 'ISTJ',
      title: '전통적 보수형 연구소',
      description: '내부 중심적이고 안정적이며 원칙적으로 집권화된 조직',
      similarCompanies: ['Daiichi Sankyo', 'Eisai'],
      strengths: ['안정성', '원칙 준수', '내부 통제', '신뢰성'],
      warnings: ['혁신 부족', '외부 협력', '변화 속도', '자율성'],
      recommendation: '안정성을 기반으로 혁신, 개방성, 권한위임을 단계적으로 도입하세요'
    }
  };
  
  const result = mbtiMap[type] || mbtiMap['ISTJ'];
  
  return {
    ...result,
    scores
  };
}

export function getCategories(): string[] {
  return Array.from(new Set(questions.map(q => q.category)));
}
