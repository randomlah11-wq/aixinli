import React, { useState } from 'react';
import { AppStage, Character, Message } from './types';
import { SetupScreen } from './components/SetupScreen';
import { StageScreen } from './components/StageScreen';
import { AnalysisScreen } from './components/AnalysisScreen';
import { Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>(AppStage.WELCOME);
  const [theme, setTheme] = useState('');
  const [userChar, setUserChar] = useState<Character>({ name: '', role: '', traits: '' });
  const [aiChar, setAiChar] = useState<Character>({ name: '', role: '', traits: '' });
  const [messages, setMessages] = useState<Message[]>([]);

  const handleSetupComplete = (user: Character, ai: Character, selectedTheme: string) => {
    setUserChar(user);
    setAiChar(ai);
    setTheme(selectedTheme);
    setStage(AppStage.STAGE);
  };

  const handleDramaEnd = (finalMessages: Message[]) => {
    setMessages(finalMessages);
    setStage(AppStage.ANALYSIS);
  };

  const handleReset = () => {
    setStage(AppStage.WELCOME);
    setMessages([]);
    setTheme('');
    // Keep user char name for convenience, reset AI
    setAiChar({ name: '', role: '', traits: '' });
  };

  return (
    <div className="min-h-screen font-sans selection:bg-drama-accent selection:text-white">
      
      {/* Welcome Screen */}
      {stage === AppStage.WELCOME && (
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 relative overflow-hidden">
          {/* Background Ambience */}
          <div className="absolute inset-0 bg-[url('https://picsum.photos/1920/1080?blur=10')] opacity-20 bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-stage-900 via-stage-900/80 to-transparent"></div>

          <div className="relative z-10 max-w-2xl animate-fade-in">
            <div className="flex justify-center mb-6">
               <div className="p-4 rounded-full bg-white/5 border border-white/10 shadow-[0_0_30px_rgba(255,215,0,0.3)]">
                 <Sparkles size={48} className="text-drama-gold" />
               </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-6 tracking-tight">
              AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-drama-gold to-drama-accent">关系心理剧</span>
            </h1>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
              在安全的AI引导空间中探索您的关系。
              通过与虚拟角色的角色扮演，发现隐藏的模式，并找到疗愈之路。
            </p>
            <button 
              onClick={() => setStage(AppStage.SETUP)}
              className="px-10 py-4 bg-drama-gold text-stage-900 text-lg font-bold rounded-full hover:bg-yellow-400 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,215,0,0.4)]"
            >
              开始体验
            </button>
          </div>
        </div>
      )}

      {stage === AppStage.SETUP && (
        <SetupScreen onComplete={handleSetupComplete} />
      )}

      {stage === AppStage.STAGE && (
        <StageScreen 
          userChar={userChar} 
          aiChar={aiChar} 
          theme={theme} 
          onEndDrama={handleDramaEnd} 
        />
      )}

      {stage === AppStage.ANALYSIS && (
        <AnalysisScreen 
          messages={messages} 
          userChar={userChar} 
          aiChar={aiChar} 
          theme={theme} 
          onReset={handleReset} 
        />
      )}
    </div>
  );
};

export default App;