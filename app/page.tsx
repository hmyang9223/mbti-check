'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { questions, calculateMBTI, getCategories, type MBTIResult } from '@/lib/mbti-data';
import { ChevronDown, ChevronUp, Share2, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer } from 'recharts';

const MAX_TEXT_LENGTH = 2000;

// 제약사 로고 URL - 로컬 파일 사용
const getCompanyLogoUrl = (companyName: string): string => {
  const logoMap: Record<string, string> = {
    'Pfizer': '/logos/pfizer.png',
    'Novartis': '/logos/novartis.png',
    'Johnson & Johnson': '/logos/johnson-johnson.png',
    'Roche': '/logos/roche.png',
    'AbbVie': '/logos/abbvie.png',
    'GSK': '/logos/gsk.png',
    'Sanofi': '/logos/sanofi.png',
    'Gilead Sciences': '/logos/gilead-sciences.png',
    'Regeneron': '/logos/regeneron.png',
    'Biogen': '/logos/biogen.png',
    'Amgen': '/logos/amgen.png',
    'Eli Lilly': '/logos/eli-lilly.png',
    'Bristol Myers Squibb': '/logos/bristol-myers-squibb.png',
    'Takeda': '/logos/takeda.png',
    'Astellas': '/logos/astellas.png',
    'AstraZeneca': '/logos/astrazeneca.png',
    'Bayer': '/logos/bayer.png',
    'Boehringer Ingelheim': '/logos/boehringer-ingelheim.png',
    'Novo Nordisk': '/logos/novo-nordisk.png',
    'Teva': '/logos/teva.png',
    'Mylan': '/logos/mylan.png',
    'Merck KGaA': '/logos/merck-kgaa.png',
    'UCB': '/logos/ucb.png',
    'Vertex': '/logos/vertex.png',
    'Moderna': '/logos/moderna.png',
    'Celgene': '/logos/celgene.png',
    'Alexion': '/logos/alexion.png',
    'Otsuka': '/logos/otsuka.png',
    'Daiichi Sankyo': '/logos/daiichi-sankyo.png',
    'Eisai': '/logos/Eisai.png',
  };
  
  return logoMap[companyName] || '/logos/images.png';
};

// 국가별 국기 이모지
const getCountryFlag = (companyName: string): string => {
  const flagMap: Record<string, string> = {
    'Pfizer': '🇺🇸',
    'Merck': '🇺🇸',
    'Johnson & Johnson': '🇺🇸',
    'Gilead Sciences': '🇺🇸',
    'Regeneron': '🇺🇸',
    'Biogen': '🇺🇸',
    'Amgen': '🇺🇸',
    'Eli Lilly': '🇺🇸',
    'Bristol Myers Squibb': '🇺🇸',
    'Moderna': '🇺🇸',
    'Vertex': '🇺🇸',
    'AbbVie': '🇺🇸',
    'Novartis': '🇨🇭',
    'Roche': '🇨🇭',
    'GSK': '🇬🇧',
    'AstraZeneca': '🇬🇧',
    'Sanofi': '🇫🇷',
    'Bayer': '🇩🇪',
    'Boehringer Ingelheim': '🇩🇪',
    'Merck KGaA': '🇩🇪',
    'Novo Nordisk': '🇩🇰',
    'Takeda': '🇯🇵',
    'Astellas': '🇯🇵',
    'Otsuka': '🇯🇵',
    'Daiichi Sankyo': '🇯🇵',
    'Eisai': '🇯🇵',
    'Teva': '🇮🇱',
    'UCB': '🇧🇪',
    'Mylan': '🇺🇸',
    'Celgene': '🇺🇸',
    'Alexion': '🇺🇸'
  };
  
  return flagMap[companyName] || '🌍';
};

export default function OrganizationMBTI() {
  const [name, setName] = useState('');
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B'>>({});
  const [additionalText, setAdditionalText] = useState('');
  const [result, setResult] = useState<MBTIResult | null>(null);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useAI, setUseAI] = useState(false);
  
  const categories = getCategories();
  const progress = (Object.keys(answers).length / questions.length) * 100;
  const isComplete = Object.keys(answers).length === questions.length;

  // 로컬 스토리지에서 불러오기
  useEffect(() => {
    const saved = localStorage.getItem('organization-mbti');
    if (saved) {
      const data = JSON.parse(saved);
      setName(data.name || '');
      setAnswers(data.answers || {});
      setAdditionalText(data.additionalText || '');
    }
  }, []);

  // 로컬 스토리지에 저장
  useEffect(() => {
    localStorage.setItem('organization-mbti', JSON.stringify({ name, answers, additionalText }));
  }, [name, answers, additionalText]);

  const handleAnswer = (questionId: string, answer: 'A' | 'B') => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const toggleCategory = (category: string) => {
    setCollapsedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleAnalyze = async () => {
    if (!isComplete) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // 기본 MBTI 계산
      const basicResult = calculateMBTI(answers);
      
      if (useAI) {
        // AI 분석 호출
        const response = await fetch('/api/analyze-mbti', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            answers,
            name,
            additionalText: additionalText.trim() || undefined,
            scores: basicResult.scores,
            mbtiType: basicResult.type
          })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          // 오류 처리
          let errorMessage = data.message || 'AI 분석 중 오류가 발생했습니다.';
          
          if (data.error === 'API_KEY_MISSING') {
            errorMessage = '⚠️ Gemini API 키가 설정되지 않았습니다.\n\n프로젝트 루트에 .env.local 파일을 생성하고\nGOOGLE_GENERATIVE_AI_API_KEY를 설정해주세요.\n\n지금은 기본 분석 결과를 표시합니다.';
          } else if (data.error === 'API_KEY_INVALID') {
            errorMessage = '⚠️ API 키가 유효하지 않습니다. 설정을 확인해주세요.\n\n지금은 기본 분석 결과를 표시합니다.';
          } else if (data.error === 'NETWORK_ERROR') {
            errorMessage = '⚠️ 네트워크 연결에 문제가 있습니다.\n인터넷 연결을 확인해주세요.\n\n지금은 기본 분석 결과를 표시합니다.';
          } else if (data.error === 'TEXT_TOO_LONG') {
            errorMessage = `⚠️ ${data.message}\n\n지금은 기본 분석 결과를 표시합니다.`;
          }
          
          setError(errorMessage);
          setResult(basicResult);
          return;
        }
        
        if (data.success && data.analysis) {
          // AI 분석 결과를 기본 결과에 병합
          const enhancedResult: MBTIResult = {
            ...basicResult,
            similarCompanies: data.analysis.similarCompanies || basicResult.similarCompanies,
            strengths: data.analysis.strengths || basicResult.strengths,
            weaknesses: data.analysis.weaknesses,
            warnings: undefined, // AI 분석 시 weaknesses 사용
            recommendation: data.analysis.personalizedRecommendation || basicResult.recommendation,
            companiesReason: data.analysis.companiesReason,
            personalizedRecommendation: data.analysis.personalizedRecommendation,
            detailedAnalysis: data.analysis.detailedAnalysis,
            analysisReason: data.analysis.analysisReason,
            radarData: data.analysis.radarData
          };
          
          setResult(enhancedResult);
        } else {
          setError('AI 응답 형식이 올바르지 않습니다. 기본 분석 결과를 표시합니다.');
          setResult(basicResult);
        }
      } else {
        // AI 미사용 시 기본 결과만
        setResult(basicResult);
      }
      
    } catch (error: any) {
      console.error('Analysis error:', error);
      setError('분석 중 오류가 발생했습니다. 기본 분석 결과를 표시합니다.');
      // 에러 시 기본 결과 사용
      const basicResult = calculateMBTI(answers);
      setResult(basicResult);
    } finally {
      setIsAnalyzing(false);
      
      setTimeout(() => {
        document.getElementById('result')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleShare = () => {
    if (!result) return;
    
    const text = `[${result.type}] ${result.title}\n\n${name}님의 조직 MBTI 진단 결과입니다.\n\n유사 제약사: ${result.similarCompanies.join(', ')}`;
    
    if (navigator.share) {
      navigator.share({
        title: '제약회사 연구소 MBTI',
        text: text,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(text);
      alert('결과가 클립보드에 복사되었습니다!');
    }
  };

  // 레이더 차트 데이터 변환
  const getRadarChartData = () => {
    if (!result?.radarData) return [];
    
    return [
      { subject: '혁신성', value: result.radarData.innovation, fullMark: 100 },
      { subject: '협업능력', value: result.radarData.collaboration, fullMark: 100 },
      { subject: '민첩성', value: result.radarData.agility, fullMark: 100 },
      { subject: '안정성', value: result.radarData.stability, fullMark: 100 },
      { subject: '윤리성', value: result.radarData.ethics, fullMark: 100 },
      { subject: '글로벌', value: result.radarData.global, fullMark: 100 }
    ];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* 헤더 영역 */}
        <Card className="border-2 border-blue-200 bg-white/80 backdrop-blur">
          <CardHeader className="text-center space-y-4">
            <div className="space-y-2">
              <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                제약회사 연구소 직원이 느끼는 MBTI
              </CardTitle>
              <CardDescription className="text-lg text-gray-600">
                제약 R&D 문화 진단 - 2분이면 완료
              </CardDescription>
            </div>
            <p className="text-sm text-gray-500 max-w-2xl mx-auto">
              12개 질문으로 업무 스타일 선택 → AI가 연구소 문화를 4가지 축으로 분석
            </p>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="max-w-md mx-auto">
              <Label htmlFor="name" className="text-base font-medium">
                성명
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="홍길동"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 h-12 text-lg"
              />
            </div>
          </CardContent>
        </Card>

        {/* 질문 영역 */}
        <div className="space-y-4">
          {categories.map((category) => {
            const categoryQuestions = questions.filter(q => q.category === category);
            const isCollapsed = collapsedCategories.has(category);
            const icon = categoryQuestions[0]?.categoryIcon || '📋';
            
            return (
              <Card key={category} className="border-2 hover:border-purple-300 transition-all">
                <CardHeader 
                  className="cursor-pointer hover:bg-gray-50 rounded-t-xl"
                  onClick={() => toggleCategory(category)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{icon}</span>
                      <CardTitle className="text-xl">{category}</CardTitle>
                      <span className="text-sm text-gray-500">
                        ({categoryQuestions.filter(q => answers[q.id]).length}/{categoryQuestions.length})
                      </span>
                    </div>
                    {isCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
                  </div>
                </CardHeader>
                
                {!isCollapsed && (
                  <CardContent className="space-y-6">
                    {categoryQuestions.map((question) => (
                      <div key={question.id} className="space-y-3 p-4 rounded-lg bg-gray-50">
                        <p className="font-medium text-gray-900">{question.question}</p>
                        
                        <RadioGroup
                          value={answers[question.id] || ''}
                          onValueChange={(value: string) => handleAnswer(question.id, value as 'A' | 'B')}
                          className="space-y-2"
                        >
                          <div className="flex items-center space-x-3 p-3 rounded-lg border-2 hover:border-blue-400 hover:bg-white transition-all cursor-pointer">
                            <RadioGroupItem value="A" id={`${question.id}-A`} />
                            <Label 
                              htmlFor={`${question.id}-A`} 
                              className="flex-1 cursor-pointer"
                            >
                              {question.optionA}
                              <span className="ml-2 text-xs text-gray-500">({question.axisA})</span>
                            </Label>
                          </div>
                          
                          <div className="flex items-center space-x-3 p-3 rounded-lg border-2 hover:border-purple-400 hover:bg-white transition-all cursor-pointer">
                            <RadioGroupItem value="B" id={`${question.id}-B`} />
                            <Label 
                              htmlFor={`${question.id}-B`} 
                              className="flex-1 cursor-pointer"
                            >
                              {question.optionB}
                              <span className="ml-2 text-xs text-gray-500">({question.axisB})</span>
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>

        {/* 추가 의견 입력 영역 */}
        <Card className="border-2 border-purple-200 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              💭 추가 의견 (선택사항)
            </CardTitle>
            <CardDescription>
              회사에 대해 느끼는 감정이나 생각을 자유롭게 작성해주세요. AI 분석에 반영됩니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="예: 우리 연구소는 혁신적인 프로젝트를 많이 진행하지만, 때로는 빠른 의사결정이 어려울 때가 있습니다..."
              value={additionalText}
              onChange={(e) => setAdditionalText(e.target.value)}
              className="min-h-32 text-base"
              maxLength={MAX_TEXT_LENGTH}
            />
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-gray-500">
                {additionalText.length > 0 && '✓ AI 분석에 반영됩니다'}
              </span>
              <span className={additionalText.length > MAX_TEXT_LENGTH * 0.9 ? 'text-red-500 font-medium' : 'text-gray-500'}>
                {additionalText.length} / {MAX_TEXT_LENGTH}자
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 진행률 & 분석 버튼 */}
        <Card className="border-2 border-purple-200 bg-white/80 backdrop-blur sticky bottom-4 shadow-xl">
          <CardContent className="py-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">진행률</span>
                  <span className="font-bold text-purple-600">
                    {Object.keys(answers).length}/{questions.length} 완료 ({Math.round(progress)}%)
                  </span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              {/* AI 분석 옵션 */}
              <div className="flex items-center justify-center gap-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                <input
                  type="checkbox"
                  id="useAI"
                  checked={useAI}
                  onChange={(e) => setUseAI(e.target.checked)}
                  className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                />
                <Label htmlFor="useAI" className="cursor-pointer flex items-center gap-2 text-base font-medium">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Gemini AI로 정밀 분석하기 (추천)
                </Label>
              </div>
              
              <Button
                onClick={handleAnalyze}
                disabled={!isComplete || isAnalyzing || !name}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <span className="animate-pulse">
                      {useAI ? 'AI 정밀 분석 중...' : '분석 중...'}
                    </span>
                  </>
                ) : (
                  <>
                    {useAI ? 'AI 정밀 분석으로 ' : ''}우리 연구소 MBTI 보기
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
              
              {!name && (
                <p className="text-sm text-red-500 text-center">성명을 입력해주세요</p>
              )}
              {!isComplete && name && (
                <p className="text-sm text-gray-500 text-center">
                  모든 질문에 답변해주세요
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 오류 메시지 */}
        {error && (
          <Card className="border-2 border-orange-300 bg-orange-50">
            <CardContent className="py-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-orange-900 mb-1">안내</p>
                  <p className="text-sm text-orange-800 whitespace-pre-line">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 결과 영역 */}
        {result && (
          <div id="result" className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Card className="border-4 border-purple-300 bg-gradient-to-br from-blue-50 to-purple-50 shadow-2xl">
              <CardHeader className="text-center space-y-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-xl">
                <div className="space-y-2">
                  <div className="inline-block px-6 py-2 bg-white/20 backdrop-blur rounded-full">
                    <CardTitle className="text-5xl font-black tracking-wider">
                      {result.type}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-2xl font-bold text-white">
                    {result.title}
                  </CardDescription>
                  <p className="text-white/90 max-w-2xl mx-auto">
                    {result.description}
                  </p>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6 py-8">
                {/* 4축 점수 */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-center mb-6">📊 조직 문화 4축 분석</h3>
                  
                  {Object.entries(result.scores).map(([key, axis]) => (
                    <div key={key} className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>{axis.leftLabel} {axis.left}%</span>
                        <span className="text-gray-600">{axis.name}</span>
                        <span>{axis.rightLabel} {axis.right}%</span>
                      </div>
                      <div className="h-6 bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 rounded-full overflow-hidden relative">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-1000"
                          style={{ width: `${axis.right}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 레이더 차트 (AI 분석 시에만) */}
                {result.radarData && (
                  <div className="p-6 bg-white rounded-xl shadow-md">
                    <h3 className="text-lg font-semibold mb-4 text-center">
                      🎯 조직 역량 레이더 차트
                    </h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <RadarChart data={getRadarChartData()}>
                        <PolarGrid stroke="#e0e0e0" />
                        <PolarAngleAxis 
                          dataKey="subject" 
                          tick={{ fill: '#666', fontSize: 14 }}
                        />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} />
                        <Radar
                          name="역량 점수"
                          dataKey="value"
                          stroke="#8b5cf6"
                          fill="#8b5cf6"
                          fillOpacity={0.6}
                        />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* 유사 제약사 */}
                <div className="p-6 bg-white rounded-xl shadow-md">
                  <p className="text-lg font-semibold mb-4">
                    💬 유사한 조직 문화를 가진 글로벌 제약사
                  </p>
                  
                  {/* 제약사 카드 그리드 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    {result.similarCompanies.map((company, index) => (
                      <div 
                        key={company}
                        className="relative flex flex-col p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200 hover:border-purple-300 transition-all hover:shadow-lg transform hover:scale-105 duration-300"
                      >
                        {/* 순위 뱃지 */}
                        {index === 0 && (
                          <div className="absolute -top-2 -right-2 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold rounded-full shadow-lg z-10">
                            Most Similar
                          </div>
                        )}
                        
                        {/* 로고 영역 */}
                        <div className="w-full h-24 mb-3 flex items-center justify-center bg-white rounded-lg p-3 shadow-sm relative overflow-hidden">
                          <img
                            src={getCompanyLogoUrl(company)}
                            alt={`${company} logo`}
                            className="max-w-full max-h-full object-contain transition-transform hover:scale-110"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = 'none';
                              const fallback = target.nextElementSibling as HTMLElement;
                              if (fallback) fallback.style.display = 'flex';
                            }}
                          />
                          {/* 로고 로드 실패 시 폴백 */}
                          <div 
                            className="hidden w-full h-full items-center justify-center"
                            style={{ display: 'none' }}
                          >
                            <div className="text-center">
                              <div className="text-3xl font-bold text-blue-600 mb-1" style={{ fontFamily: 'Arial, sans-serif' }}>
                                {company.split(' ')[0].substring(0, 3).toUpperCase()}
                              </div>
                              <div className="text-xs text-gray-400">PHARMA</div>
                            </div>
                          </div>
                        </div>
                        
                        {/* 회사 정보 */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-blue-900 text-sm truncate">
                              {company}
                            </p>
                            <p className="text-xs text-blue-600">
                              Global Pharma
                            </p>
                          </div>
                          
                          {/* 국기 */}
                          <div className="text-2xl opacity-70 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            {getCountryFlag(company)}
                          </div>
                        </div>
                        
                        {/* 순위 표시 */}
                        <div className="mt-2 pt-2 border-t border-blue-100">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">유사도 순위</span>
                            <span className="font-bold text-purple-600">#{index + 1}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {result.companiesReason && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-900">
                        <span className="font-semibold">선택 이유:</span> {result.companiesReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* AI 상세 분석 이유 */}
                {result.analysisReason && (
                  <div className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200">
                    <p className="text-lg font-semibold mb-3 text-indigo-900 flex items-center gap-2">
                      🔍 분석 근거
                    </p>
                    <p className="text-indigo-900 leading-relaxed whitespace-pre-line">
                      {result.analysisReason}
                    </p>
                  </div>
                )}

                {/* 강점 & 보완 영역 (가로 배치) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 강점 */}
                  <div className="p-6 bg-green-50 rounded-xl border-2 border-green-200">
                    <p className="text-lg font-semibold mb-3 text-green-800">💡 우리 연구소의 강점</p>
                    <ul className="space-y-2">
                      {result.strengths.map((strength, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-green-600 mt-1">✓</span>
                          <span className="text-green-900">{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 보완 영역 */}
                  <div className="p-6 bg-orange-50 rounded-xl border-2 border-orange-200">
                    <p className="text-lg font-semibold mb-3 text-orange-800">⚠️ 보완이 필요한 영역</p>
                    <ul className="space-y-2">
                      {(result.weaknesses || result.warnings || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-orange-600 mt-1">!</span>
                          <span className="text-orange-900">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* AI 상세 분석 */}
                {result.detailedAnalysis && (
                  <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                    <p className="text-lg font-semibold mb-3 text-purple-900 flex items-center gap-2">
                      🤖 AI 상세 분석
                    </p>
                    <p className="text-purple-900 leading-relaxed whitespace-pre-line">
                      {result.detailedAnalysis}
                    </p>
                  </div>
                )}

                {/* 개인화 결과 */}
                <div className="p-6 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl border-2 border-cyan-200">
                  <p className="text-lg font-semibold mb-3 text-cyan-900">
                    🌟 {name}님을 위한 분석
                  </p>
                  <p className="text-cyan-900 leading-relaxed">
                    {name}님은 <span className="font-bold">{result.similarCompanies[0]}</span> 연구소와 
                    유사한 조직 문화를 느끼고 계십니다.
                  </p>
                </div>

                {/* 추천사항 */}
                <div className="p-6 bg-blue-50 rounded-xl border-2 border-blue-200">
                  <p className="text-lg font-semibold mb-3 text-blue-800">🌍 추천 액션 아이템</p>
                  <p className="text-blue-900 leading-relaxed whitespace-pre-line">
                    {result.personalizedRecommendation || result.recommendation}
                  </p>
                  <p className="mt-4 text-sm text-blue-700">
                    💡 <span className="font-bold">{result.similarCompanies[0]}</span>에서 출간한 
                    연구 논문과 백서를 검토하여 벤치마킹하세요.
                  </p>
                </div>

                {/* 공유 버튼 */}
                <Button
                  onClick={handleShare}
                  variant="outline"
                  className="w-full h-12 text-base font-semibold border-2"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  결과 공유하기
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
        </div>
    </div>
  );
}
