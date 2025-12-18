
import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import PrayerHistory from './components/PrayerHistory';
import { GeminiService, decodeBase64, decodeAudioData } from './services/geminiService';
import { PrayerRecord } from './types';

const App: React.FC = () => {
  const [userName, setUserName] = useState('');
  const [request, setRequest] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentPrayer, setCurrentPrayer] = useState<PrayerRecord | null>(null);
  const [history, setHistory] = useState<PrayerRecord[]>([]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  const geminiService = useRef(new GeminiService());
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  const handlePrayerRequest = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userName.trim() || !request.trim() || isLoading) return;

    // 브라우저 오디오 컨텍스트 준비
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    setIsLoading(true);
    setCurrentPrayer(null);
    setIsCopied(false);
    stopAllAudio();

    try {
      const { prayer, hymnTitle, hymnUrl } = await geminiService.current.generatePrayerAndHymn(request, userName);
      
      const newRecord: PrayerRecord = {
        id: Date.now().toString(),
        userName: userName,
        request: request,
        prayer: prayer,
        hymnTitle: hymnTitle,
        hymnUrl: hymnUrl,
        timestamp: new Date(),
      };

      setCurrentPrayer(newRecord);
      setHistory(prev => [newRecord, ...prev].slice(0, 10));

      const base64Audio = await geminiService.current.generateSpeech(prayer);
      setCurrentPrayer(prev => prev ? { ...prev, audioData: base64Audio } : null);
      
      // 목사님 목소리 낭독 시작
      playPrayerAudio(base64Audio);

    } catch (error) {
      alert("기도를 준비하는 중에 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const playPrayerAudio = async (base64: string) => {
    try {
      stopAllAudio();
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      setIsAudioPlaying(true);
      const audioBytes = decodeBase64(base64);
      const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setIsAudioPlaying(false);
      };
      
      audioSourceRef.current = source;
      source.start();
    } catch (error) {
      console.error("낭독 재생 실패:", error);
      setIsAudioPlaying(false);
    }
  };

  const stopAllAudio = () => {
    if (audioSourceRef.current) {
      try { audioSourceRef.current.stop(); } catch (e) {}
      audioSourceRef.current = null;
    }
    setIsAudioPlaying(false);
  };

  const handleCopyPrayer = () => {
    if (!currentPrayer) return;
    
    const textToCopy = `[문영찬 목사님의 축복기도]\n\n${currentPrayer.prayer}\n\n- 순천주성교회`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error('복사 실패:', err);
    });
  };

  const selectFromHistory = (record: PrayerRecord) => {
    setCurrentPrayer(record);
    setIsCopied(false);
    stopAllAudio();
    if (record.audioData) {
      playPrayerAudio(record.audioData);
    }
  };

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden">
      <div className="max-w-4xl mx-auto px-4 pt-10">
        <Header />

        <main className="mt-8 space-y-8">
          {/* 입력 폼 */}
          <div className="glass-card p-6 md:p-8 rounded-3xl shadow-2xl border-white/20">
            <h2 className="text-xl font-bold text-stone-800 mb-6 flex items-center gap-2">
              <i className="fa-solid fa-heart text-red-500 animate-pulse"></i>
              목사님께 기도 제목 보내기
            </h2>
            <form onSubmit={handlePrayerRequest} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="userName" className="block text-sm font-semibold text-stone-600 ml-1">
                  성도님 성함
                </label>
                <input
                  id="userName"
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="예: 홍길동 집사"
                  className="w-full p-4 rounded-xl bg-white/50 border border-stone-200 focus:ring-2 focus:ring-amber-400 outline-none transition-all text-stone-800 font-medium"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="request" className="block text-sm font-semibold text-stone-600 ml-1">
                  기도 제목
                </label>
                <textarea
                  id="request"
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  placeholder="하나님께 아뢰고 싶은 마음을 적어주세요..."
                  className="w-full h-32 p-4 rounded-2xl bg-white/50 border border-stone-200 focus:ring-2 focus:ring-amber-400 outline-none transition-all text-stone-800 text-lg resize-none"
                  disabled={isLoading}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading || !request.trim() || !userName.trim()}
                  className={`px-8 py-4 rounded-full font-bold text-lg shadow-lg transition-all flex items-center gap-2 ${isLoading ? 'bg-stone-300 text-stone-500' : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'}`}
                >
                  {isLoading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-hands-praying"></i>}
                  {isLoading ? '기도를 준비하고 있습니다...' : '축복기도 받기'}
                </button>
              </div>
            </form>
          </div>

          {/* 결과 카드 */}
          {currentPrayer && (
            <div className="glass-card p-6 md:p-10 rounded-3xl shadow-2xl bg-white/95 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="mb-8 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-white shadow-md flex-shrink-0">
                    <i className="fa-solid fa-cross"></i>
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold text-stone-800 font-myeongjo">{currentPrayer.userName}님을 위한 기도</h3>
                    <p className="text-stone-500 text-sm">순천주성교회 문영찬 목사</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleCopyPrayer}
                    className={`w-12 h-12 flex items-center justify-center rounded-full shadow-md transition-all ${isCopied ? 'bg-green-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                    title="기도문 복사하기"
                  >
                    <i className={`fa-solid ${isCopied ? 'fa-check' : 'fa-copy'}`}></i>
                  </button>
                  {currentPrayer.audioData && (
                    <button 
                      onClick={() => isAudioPlaying ? stopAllAudio() : playPrayerAudio(currentPrayer.audioData!)}
                      className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full shadow-lg transition-all ${isAudioPlaying ? 'bg-red-600 text-white' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                      title={isAudioPlaying ? "기도 중단" : "다시 듣기"}
                    >
                      <i className={`fa-solid ${isAudioPlaying ? 'fa-pause text-xl' : 'fa-play text-xl ml-1'}`}></i>
                    </button>
                  )}
                </div>
              </div>

              {/* 유튜브 찬송 추천 섹션 */}
              {currentPrayer.hymnTitle && (
                <div className="mb-8 p-5 bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl border border-red-100 flex flex-col md:flex-row items-center justify-between shadow-sm gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center bg-white border border-red-200 text-red-600 shadow-sm">
                      <i className="fa-brands fa-youtube text-2xl"></i>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest block mb-0.5">목사님 추천 찬송</span>
                      <span className="text-stone-800 font-bold text-lg">{currentPrayer.hymnTitle}</span>
                    </div>
                  </div>
                  <a 
                    href={currentPrayer.hymnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF0000] text-white font-bold text-sm shadow-md hover:bg-[#CC0000] transition-all hover:scale-105"
                  >
                    <i className="fa-brands fa-youtube"></i>
                    유튜브에서 찬양 듣기
                  </a>
                </div>
              )}

              <div className="space-y-6 text-stone-800 leading-relaxed text-xl font-myeongjo italic border-l-4 border-red-200 pl-6 py-2 bg-stone-50/50 rounded-r-xl relative">
                {currentPrayer.prayer.split('\n').map((line, i) => (
                  <p key={i} className={line.trim() === '' ? 'h-4' : ''}>{line}</p>
                ))}
              </div>
              
              <div className="mt-10 pt-6 border-t border-stone-100 text-center">
                <p className="text-stone-400 text-xs leading-relaxed">
                  성도님의 영적 평안을 위해 문영찬 목사님이 엄선한 찬송입니다.<br/>
                  기도문을 복사하여 마음속에 깊이 새기시길 소원합니다.
                </p>
              </div>
            </div>
          )}

          <PrayerHistory history={history} onSelect={selectFromHistory} />
        </main>
      </div>

      {/* 생활감동TV 바로가기 플로팅 버튼 */}
      <div className="fixed bottom-6 right-6 z-50">
        <a
          href="https://www.youtube.com/@myc9129tv_young/shorts"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 bg-white/90 backdrop-blur-md border border-red-100 pl-4 pr-6 py-3 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(255,0,0,0.2)] transition-all hover:scale-105 border-red-500/20"
        >
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#FF0000] text-white shadow-inner group-hover:rotate-12 transition-transform">
            <i className="fa-brands fa-youtube text-lg"></i>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-red-600 leading-none mb-0.5">YOUTUBE</span>
            <span className="text-stone-800 font-bold text-sm whitespace-nowrap">생활감동TV 바로가기</span>
          </div>
        </a>
      </div>

      <footer className="mt-20 text-center py-10 text-white/50 text-xs">
        <p>© 2024 순천주성교회 • 문영찬 목사 AI 축복기도</p>
      </footer>
    </div>
  );
};

export default App;
