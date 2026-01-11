# 🏢 우리 연구소 조직 MBTI 진단

제약 R&D 연구소의 조직 문화를 4가지 축으로 분석하여 MBTI로 시각화하는 서비스입니다.

## ✨ 주요 기능

- 📋 **12개 질문 진단**: 의사결정, 혁신성, 가치관, 관계 지향성 4가지 축 분석
- 🤖 **Gemini AI 정밀 분석**: 선택적으로 AI를 활용한 정밀 진단 가능
- 💭 **추가 의견 입력**: 자유롭게 조직에 대한 의견 작성 (AI 분석에 반영)
- 📊 **레이더 차트**: 6가지 역량(혁신성, 협업, 민첩성, 안정성, 윤리성, 글로벌)을 시각화
- 🌍 **글로벌 제약사 비교**: 16가지 MBTI 타입별 유사 제약사 매칭
- 💾 **자동 저장**: 로컬 스토리지를 통한 진행 상황 자동 저장
- 📱 **반응형 디자인**: 모바일, 태블릿, 데스크톱 완벽 지원

## 🚀 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경 변수 설정 (선택사항)

Gemini AI 정밀 분석 기능을 사용하려면 API 키가 필요합니다.

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
# Gemini API Key
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

#### API 키 발급 방법:
1. https://aistudio.google.com/ 접속
2. "Get API key" 클릭
3. 새 API 키 생성
4. 복사한 키를 `.env.local`에 붙여넣기

> ⚠️ **주의**: API 키 없이도 기본 분석은 가능합니다. AI 정밀 분석 기능만 비활성화됩니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

## 🎯 사용 방법

1. **성명 입력**: 본인의 이름을 입력합니다
2. **질문 답변**: 12개의 질문에 A 또는 B로 답변합니다
   - ⚖️ 의사결정 스타일 (3문항)
   - 🚀 혁신 vs 안정 (3문항)
   - 💎 가치 우선순위 (3문항)
   - 🤝 관계 지향성 (3문항)
3. **추가 의견 (선택)**: 조직에 대한 생각을 자유롭게 작성 (최대 2000자)
4. **AI 분석 선택**: Gemini AI 정밀 분석 옵션 체크 (API 키 필요)
5. **분석 시작**: "우리 연구소 MBTI 보기" 버튼 클릭
6. **결과 확인**: 
   - MBTI 타입 및 설명
   - 4축 점수 시각화
   - 레이더 차트 (AI 분석 시)
   - 유사 글로벌 제약사
   - 강점 및 보완 영역
   - 개인화된 추천사항

## 🏗️ 기술 스택

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Tailwind CSS, Shadcn/ui
- **Charts**: Recharts
- **AI**: Gemini API (Google AI SDK)
- **Icons**: Lucide React

## 📁 프로젝트 구조

```
sentiment-analyzer_v1/
├── app/
│   ├── api/
│   │   └── analyze-mbti/
│   │       └── route.ts          # Gemini API 백엔드
│   ├── layout.tsx                # 루트 레이아웃
│   └── page.tsx                  # 메인 진단 페이지
├── lib/
│   ├── mbti-data.ts              # 질문 데이터 & MBTI 로직
│   └── utils.ts                  # 유틸리티 함수
├── components/
│   └── ui/                       # Shadcn/ui 컴포넌트
├── .env.local                    # 환경 변수 (수동 생성 필요)
└── package.json
```

## 🎨 MBTI 타입 (16가지)

| 타입 | 설명 | 유사 제약사 예시 |
|------|------|------------------|
| DIPE | 혁신 도전자형 | Pfizer, Merck |
| DIJP | 원칙적 혁신가형 | Novartis, J&J |
| DSPE | 안정적 네트워커형 | Roche, AbbVie |
| DSJP | 원칙적 안정가형 | GSK, Sanofi |
| ... | ... | ... |

## ⚠️ 오류 처리

### API 키 관련 오류
- **API_KEY_MISSING**: `.env.local` 파일에 API 키 추가 필요
- **API_KEY_INVALID**: API 키가 유효하지 않음, 재발급 필요

### 네트워크 오류
- **NETWORK_ERROR**: 인터넷 연결 확인 필요

### 입력 오류
- **TEXT_TOO_LONG**: 추가 의견은 최대 2000자까지 입력 가능

> 📌 **참고**: 오류 발생 시에도 기본 분석 결과는 제공됩니다.

## 🔒 보안

- `.env.local` 파일은 `.gitignore`에 포함되어 있습니다
- API 키는 서버 사이드에서만 사용됩니다
- 클라이언트에 노출되지 않습니다

## 📦 빌드 및 배포

### 프로덕션 빌드
```bash
npm run build
npm start
```

### Vercel 배포
1. Vercel 프로젝트에서 환경 변수 설정
2. `GOOGLE_GENERATIVE_AI_API_KEY` 추가
3. 자동 배포

## 🤝 기여

이슈 및 풀 리퀘스트를 환영합니다!

## 📄 라이선스

MIT License

---

**Made with ❤️ for Pharma R&D Teams**
