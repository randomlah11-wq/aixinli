import React, { useEffect, useState } from 'react';
import { Character, Message, AnalysisResult } from '../types';
import { analyzeDramaSession } from '../services/geminiService';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Heart, ShieldAlert, Lightbulb, RefreshCw, Download } from 'lucide-react';

interface Props {
  messages: Message[];
  userChar: Character;
  aiChar: Character;
  theme: string;
  onReset: () => void;
}

export const AnalysisScreen: React.FC<Props> = ({ messages, userChar, aiChar, theme, onReset }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const result = await analyzeDramaSession(messages, userChar, aiChar, theme);
        setAnalysis(result);
      } catch (error) {
        console.error("Analysis failed", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [messages, userChar, aiChar, theme]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stage-900 text-white">
        <div className="w-16 h-16 border-4 border-drama-gold border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-serif animate-pulse">导演正在回看录像...</h2>
        <p className="text-gray-400 mt-2">生成心理洞察中</p>
      </div>
    );
  }

  if (!analysis) return <div>Error loading analysis.</div>;

  return (
    <div className="min-h-screen bg-stage-900 text-white overflow-y-auto p-6 pb-20">
      <div className="max-w-5xl mx-auto animate-fade-in">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif text-drama-gold mb-2">谢幕</h1>
          <p className="text-gray-400">与 {aiChar.name} 的会话洞察</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Card 1: Emotional Pattern */}
          <div className="bg-stage-800/50 border border-white/10 rounded-2xl p-6 backdrop-blur hover:border-drama-healing/30 transition-all">
            <div className="flex items-center mb-4 text-drama-healing">
              <RefreshCw className="mr-2" />
              <h3 className="font-bold uppercase tracking-wider text-sm">情绪模式</h3>
            </div>
            <p className="text-gray-200 leading-relaxed">{analysis.emotionalPattern}</p>
          </div>

          {/* Card 2: Hidden Needs */}
          <div className="bg-stage-800/50 border border-white/10 rounded-2xl p-6 backdrop-blur hover:border-drama-accent/30 transition-all">
             <div className="flex items-center mb-4 text-drama-accent">
              <Heart className="mr-2" />
              <h3 className="font-bold uppercase tracking-wider text-sm">潜在需求</h3>
            </div>
            <p className="text-gray-200 leading-relaxed">{analysis.hiddenNeeds}</p>
          </div>

          {/* Card 3: Blind Spots */}
          <div className="bg-stage-800/50 border border-white/10 rounded-2xl p-6 backdrop-blur hover:border-red-400/30 transition-all">
             <div className="flex items-center mb-4 text-red-400">
              <ShieldAlert className="mr-2" />
              <h3 className="font-bold uppercase tracking-wider text-sm">盲点</h3>
            </div>
            <p className="text-gray-200 leading-relaxed">{analysis.communicationBlindSpots}</p>
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 h-80">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">情绪强度流向</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analysis.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="label" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" domain={[0, 10]} hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#24243e', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px' }}
                itemStyle={{ color: '#ffd700' }}
              />
              <Line 
                type="monotone" 
                dataKey="intensity" 
                stroke="#ffd700" 
                strokeWidth={3} 
                dot={{ fill: '#ffd700' }} 
                activeDot={{ r: 8 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Suggestions */}
        <div className="bg-gradient-to-r from-stage-800 to-stage-900 border border-drama-gold/20 rounded-2xl p-8 mb-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-drama-gold to-transparent"></div>
          <div className="flex items-start">
            <div className="bg-drama-gold/10 p-3 rounded-full mr-4">
              <Lightbulb className="text-drama-gold" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-serif text-white mb-4">导演的疗愈建议</h3>
              <ul className="space-y-3">
                {analysis.healingSuggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex items-start text-gray-300">
                    <span className="mr-2 text-drama-gold">•</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-center space-x-4">
          <button 
            onClick={onReset}
            className="px-8 py-3 bg-white text-stage-900 font-bold rounded-full hover:bg-gray-200 transition-colors shadow-lg shadow-white/10"
          >
            开启新剧目
          </button>
        </div>

      </div>
    </div>
  );
};