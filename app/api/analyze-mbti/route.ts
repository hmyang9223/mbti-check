import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import { questions } from '@/lib/mbti-data';
import { NextRequest } from 'next/server';

// 입력 텍스트 최대 길이
const MAX_TEXT_LENGTH = 2000;

export async function POST(req: NextRequest) {
  try {
    // API 키 확인
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      return Response.json(
        { 
          success: false, 
          error: 'API_KEY_MISSING',
          message: 'Gemini API 키가 설정되지 않았습니다. .env.local 파일에 GOOGLE_GENERATIVE_AI_API_KEY를 설정해주세요.' 
        },
        { status: 400 }
      );
    }

    const { answers, name, additionalText, scores, mbtiType } = await req.json();

    // 입력 검증
    if (!answers || !name || !scores || !mbtiType) {
      return Response.json(
        { success: false, error: 'INVALID_INPUT', message: '필수 입력값이 누락되었습니다.' },
        { status: 400 }
      );
    }

    // 추가 텍스트 길이 제한 확인
    if (additionalText && additionalText.length > MAX_TEXT_LENGTH) {
      return Response.json(
        { 
          success: false, 
          error: 'TEXT_TOO_LONG', 
          message: `입력 텍스트가 너무 깁니다. 최대 ${MAX_TEXT_LENGTH}자까지 입력 가능합니다.` 
        },
        { status: 400 }
      );
    }

    // 답변을 텍스트로 변환
    const answersText = Object.entries(answers)
      .map(([qId, answer]) => {
        const q = questions.find(q => q.id === qId);
        return `${q?.question}: ${answer === 'A' ? q?.optionA : q?.optionB}`;
      })
      .join('\n');

    const prompt = `
당신은 제약 R&D 조직 문화 전문 컨설턴트입니다.

**진단 대상자**: ${name}님
**MBTI 타입**: ${mbtiType}

**4축 점수 분석**:
- 의사결정: 집권 ${scores.axis1.left}% vs 분권 ${scores.axis1.right}%
- 혁신성: 안정 ${scores.axis2.left}% vs 혁신 ${scores.axis2.right}%
- 가치관: 원칙 ${scores.axis3.left}% vs 실용 ${scores.axis3.right}%
- 관계: 내부 ${scores.axis4.left}% vs 외부 ${scores.axis4.right}%

**설문 답변**:
${answersText}

${additionalText ? `\n**추가 의견**:\n${additionalText}\n` : ''}

다음 항목을 분석하여 JSON 형식으로 제공해주세요:

1. **similarCompanies**: 유사한 조직 문화를 가진 글로벌 다국적 제약사 3개 (배열)
2. **companiesReason**: 해당 제약사들을 선택한 구체적 이유 (150자 이상)
3. **strengths**: 조직의 핵심 강점 5가지 (배열)
4. **weaknesses**: 보완이 필요한 영역 5가지 (배열)
5. **radarData**: 6개 항목의 레이더 차트 데이터 (각 항목은 0-100 점수)
   - innovation: 혁신성
   - collaboration: 협업능력
   - agility: 민첩성
   - stability: 안정성
   - ethics: 윤리성
   - global: 글로벌 역량
6. **personalizedRecommendation**: ${name}님을 위한 개인화된 실행 가능한 조언 (200자 이상)
7. **detailedAnalysis**: 전체적인 상세 분석 및 해석 (300자 이상)
8. **analysisReason**: 이러한 분석 결과가 나온 구체적 이유와 근거 (200자 이상)

응답 형식:
\`\`\`json
{
  "similarCompanies": ["회사1", "회사2", "회사3"],
  "companiesReason": "선택 이유...",
  "strengths": ["강점1", "강점2", "강점3", "강점4", "강점5"],
  "weaknesses": ["약점1", "약점2", "약점3", "약점4", "약점5"],
  "radarData": {
    "innovation": 85,
    "collaboration": 70,
    "agility": 60,
    "stability": 90,
    "ethics": 95,
    "global": 75
  },
  "personalizedRecommendation": "개인화된 추천...",
  "detailedAnalysis": "상세 분석...",
  "analysisReason": "분석 근거..."
}
\`\`\`
`;

    // Gemini API 호출
    const { text } = await generateText({
      model: google('gemini-2.0-flash-exp'), // gemini-2.5-flash-lite가 아직 없어서 최신 모델 사용
      prompt: prompt,
      temperature: 0.7,
    });

    // JSON 추출
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('AI 응답에서 JSON을 찾을 수 없습니다.');
    }

    const analysis = JSON.parse(jsonMatch[0]);

    // 응답 검증
    if (!analysis.similarCompanies || !analysis.strengths || !analysis.radarData) {
      throw new Error('AI 응답 형식이 올바르지 않습니다.');
    }

    return Response.json({
      success: true,
      analysis: analysis,
      rawText: text
    });

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    
    // 네트워크 오류 처리
    if (error.message?.includes('fetch') || error.message?.includes('network')) {
      return Response.json(
        { 
          success: false, 
          error: 'NETWORK_ERROR',
          message: '네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.' 
        },
        { status: 503 }
      );
    }

    // API 키 오류
    if (error.message?.includes('API key') || error.status === 401) {
      return Response.json(
        { 
          success: false, 
          error: 'API_KEY_INVALID',
          message: 'API 키가 유효하지 않습니다. 설정을 확인해주세요.' 
        },
        { status: 401 }
      );
    }

    // 일반 오류
    return Response.json(
      { 
        success: false, 
        error: 'ANALYSIS_FAILED',
        message: 'AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
