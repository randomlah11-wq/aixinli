import React, { useState } from 'react';
import { AppStage, Character } from '../types';
import { ArrowRight, User, Users, BookOpen } from 'lucide-react';

interface Props {
  onComplete: (user: Character, ai: Character, theme: string) => void;
}

export const SetupScreen: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [theme, setTheme] = useState('');
  const [userChar, setUserChar] = useState<Character>({ name: '我', role: '自己', traits: '诚实，寻求答案' });
  const [aiChar, setAiChar] = useState<Character>({ name: '', role: '', traits: '' });

  const themes = [
    { id: 'conflict', title: '冲突解决', desc: '解决反复出现的争吵或误解。', icon: '⚔️' },
    { id: 'empathy', title: '寻求共情', desc: '向通常不倾听的人表达深层感受。', icon: '❤️' },
    { id: 'boundary', title: '设立界限', desc: '练习说“不”或定义你的底线。', icon: '🛡️' },
    { id: 'goodbye', title: '告别/结束', desc: '与过去的关系或人好好说再见。', icon: '🍂' }
  ];

  const handleThemeSelect = (t: string) => {
    setTheme(t);
    setStep(2);
  };

  const handleSubmit = () => {
    if (aiChar.name && aiChar.role) {
      onComplete(userChar, aiChar, theme);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 max-w-4xl mx-auto">
      <div className="w-full bg-stage-800/50 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl animate-fade-in">
        
        {/* Progress Steps */}
        <div className="flex justify-between mb-8 border-b border-white/10 pb-4">
          <div className={`flex items-center ${step >= 1 ? 'text-drama-gold' : 'text-gray-500'}`}>
            <BookOpen size={20} className="mr-2" /> <span className="font-serif">1. 主题</span>
          </div>
          <div className={`flex items-center ${step >= 2 ? 'text-drama-gold' : 'text-gray-500'}`}>
            <User size={20} className="mr-2" /> <span className="font-serif">2. 您</span>
          </div>
          <div className={`flex items-center ${step >= 3 ? 'text-drama-gold' : 'text-gray-500'}`}>
            <Users size={20} className="mr-2" /> <span className="font-serif">3. 对方</span>
          </div>
        </div>

        {/* STEP 1: THEME */}
        {step === 1 && (
          <div className="animate-slide-up">
            <h2 className="text-3xl font-serif mb-6 text-center">您的心中有什么困扰？</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleThemeSelect(t.title)}
                  className="p-6 bg-stage-700 hover:bg-stage-600 border border-white/5 rounded-xl text-left transition-all hover:scale-[1.02] group"
                >
                  <div className="text-4xl mb-3">{t.icon}</div>
                  <h3 className="text-xl font-bold mb-1 group-hover:text-drama-gold">{t.title}</h3>
                  <p className="text-gray-400 text-sm">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: USER CHARACTER */}
        {step === 2 && (
          <div className="animate-slide-up max-w-lg mx-auto">
            <h2 className="text-3xl font-serif mb-6 text-center">在这个故事中，您是谁？</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">您的称呼</label>
                <input
                  type="text"
                  value={userChar.name}
                  onChange={(e) => setUserChar({ ...userChar, name: e.target.value })}
                  className="w-full bg-stage-900 border border-white/20 rounded-lg p-3 focus:outline-none focus:border-drama-healing"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">您当前的心态</label>
                <input
                  type="text"
                  value={userChar.traits}
                  onChange={(e) => setUserChar({ ...userChar, traits: e.target.value })}
                  placeholder="例如：焦虑、充满希望、疲惫..."
                  className="w-full bg-stage-900 border border-white/20 rounded-lg p-3 focus:outline-none focus:border-drama-healing"
                />
              </div>
              <button
                onClick={() => setStep(3)}
                className="w-full mt-4 bg-drama-gold text-stage-900 font-bold py-3 rounded-lg hover:bg-yellow-400 transition-colors flex items-center justify-center"
              >
                下一步 <ArrowRight size={18} className="ml-2" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AI CHARACTER */}
        {step === 3 && (
          <div className="animate-slide-up max-w-lg mx-auto">
            <h2 className="text-3xl font-serif mb-6 text-center">您想对谁倾诉？</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">对方的称呼</label>
                <input
                  type="text"
                  value={aiChar.name}
                  onChange={(e) => setAiChar({ ...aiChar, name: e.target.value })}
                  placeholder="例如：妈妈、前任、内心的批评者"
                  className="w-full bg-stage-900 border border-white/20 rounded-lg p-3 focus:outline-none focus:border-drama-healing"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">对方的角色</label>
                <select
                  value={aiChar.role}
                  onChange={(e) => setAiChar({ ...aiChar, role: e.target.value })}
                  className="w-full bg-stage-900 border border-white/20 rounded-lg p-3 focus:outline-none focus:border-drama-healing"
                >
                  <option value="">请选择角色...</option>
                  <option value="父母">父母</option>
                  <option value="伴侣">伴侣/配偶</option>
                  <option value="前任">前任</option>
                  <option value="朋友">朋友</option>
                  <option value="老板">老板/同事</option>
                  <option value="内在自我">内在自我 (内在小孩/批评者)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">对方的性格/心情</label>
                <textarea
                  value={aiChar.traits}
                  onChange={(e) => setAiChar({ ...aiChar, traits: e.target.value })}
                  placeholder="例如：防御心强、冷漠、温暖但忙碌、极其理智..."
                  className="w-full bg-stage-900 border border-white/20 rounded-lg p-3 h-24 focus:outline-none focus:border-drama-healing"
                />
              </div>
              <button
                onClick={handleSubmit}
                disabled={!aiChar.name || !aiChar.role}
                className="w-full mt-4 bg-drama-accent text-white font-bold py-3 rounded-lg hover:bg-pink-600 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,0,204,0.5)]"
              >
                开始演出
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};