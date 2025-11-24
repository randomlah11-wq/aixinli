import React, { useState, useRef, useEffect } from 'react';
import { Character, Message, RoleType } from '../types';
import { generateActorResponse } from '../services/geminiService';
import { Send, StopCircle, Mic, Sparkles, User as UserIcon } from 'lucide-react';

interface Props {
  userChar: Character;
  aiChar: Character;
  theme: string;
  onEndDrama: (messages: Message[]) => void;
}

export const StageScreen: React.FC<Props> = ({ userChar, aiChar, theme, onEndDrama }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial "Curtain Up" message
  useEffect(() => {
    const initialMsg: Message = {
      id: 'intro',
      sender: RoleType.AI_DIRECTOR,
      content: `舞台已就绪。你是 ${userChar.name}，面对着 ${aiChar.name}。主题是“${theme}”。当你准备好时，请说出你的第一句台词。`,
      timestamp: Date.now(),
      emotion: '平静'
    };
    setMessages([initialMsg]);
  }, [userChar, aiChar, theme]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: RoleType.USER,
      content: input,
      timestamp: Date.now(),
      emotion: '平静' // Could add simple sentiment analysis later
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Delay slightly for realism
      await new Promise(resolve => setTimeout(resolve, 800));

      const response = await generateActorResponse(
        messages.concat(userMsg), // Pass history including new message
        userChar,
        aiChar,
        theme,
        userMsg.content
      );

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: RoleType.AI_ACTOR,
        content: response.text,
        emotion: response.emotion,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error("Failed to get response", err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-screen w-full relative overflow-hidden">
      
      {/* Left Side: The Stage (Chat) */}
      <div className="flex-1 flex flex-col h-full bg-stage-900 relative">
        
        {/* Header */}
        <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-stage-800/80 backdrop-blur">
          <div className="flex items-center space-x-4">
             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
             <h1 className="font-serif text-lg text-white tracking-wide uppercase">正在上演: {theme}</h1>
          </div>
          <button 
            onClick={() => onEndDrama(messages)}
            className="flex items-center text-sm text-red-400 hover:text-red-300 transition-colors border border-red-500/30 px-3 py-1 rounded-full"
          >
            <StopCircle size={16} className="mr-2" /> 结束剧目
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
          {messages.map((msg) => {
            const isUser = msg.sender === RoleType.USER;
            const isDirector = msg.sender === RoleType.AI_DIRECTOR;
            
            if (isDirector) {
              return (
                <div key={msg.id} className="flex justify-center my-4">
                  <div className="bg-stage-700/50 text-gray-300 text-sm px-4 py-2 rounded-full border border-white/5 font-serif italic flex items-center">
                    <Sparkles size={12} className="mr-2 text-drama-gold" />
                    {msg.content}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}>
                <div className={`max-w-[70%] relative`}>
                  
                  {/* Character Name Label */}
                  <div className={`text-xs mb-1 font-bold opacity-70 ${isUser ? 'text-right text-drama-healing' : 'text-left text-drama-accent'}`}>
                     {isUser ? userChar.name : aiChar.name}
                  </div>

                  {/* Bubble */}
                  <div className={`p-4 rounded-2xl shadow-lg leading-relaxed ${
                    isUser 
                      ? 'bg-stage-700 text-white rounded-tr-none border border-drama-healing/20' 
                      : 'bg-white/10 text-white rounded-tl-none border border-drama-accent/20'
                  }`}>
                    {msg.content}
                  </div>

                  {/* Emotion Tag (Only for AI for now) */}
                  {!isUser && msg.emotion && (
                    <div className="absolute -bottom-3 left-2 bg-black/60 text-[10px] px-2 py-0.5 rounded-full text-gray-300 uppercase tracking-wider border border-white/10">
                      {msg.emotion}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          
          {/* Typing Indicator */}
          {isTyping && (
             <div className="flex justify-start animate-fade-in">
               <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-tl-none flex space-x-1 items-center">
                 <div className="w-1.5 h-1.5 bg-drama-accent rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-drama-accent rounded-full animate-bounce delay-100"></div>
                 <div className="w-1.5 h-1.5 bg-drama-accent rounded-full animate-bounce delay-200"></div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-stage-800 border-t border-white/10">
          <div className="max-w-4xl mx-auto relative flex items-center">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`与 ${aiChar.name} 对话...`}
              className="w-full bg-stage-900 border border-white/20 rounded-xl py-4 pl-4 pr-14 focus:outline-none focus:border-drama-gold/50 resize-none h-14 shadow-inner"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-2 p-2 text-drama-gold hover:bg-white/5 rounded-full transition-colors disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </div>
          <div className="text-center mt-2 text-xs text-gray-500">
            Shift + Enter 换行。说出你的心声。
          </div>
        </div>

      </div>
      
      {/* Right Side: Director/Character Info (Hidden on mobile for space, or minimal) */}
      <div className="hidden lg:block w-80 bg-stage-950 border-l border-white/10 p-6">
        <div className="mb-8 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-drama-accent to-purple-600 mx-auto mb-4 flex items-center justify-center shadow-lg shadow-purple-900/50">
            <UserIcon size={40} className="text-white" />
          </div>
          <h2 className="text-xl font-serif font-bold text-white">{aiChar.name}</h2>
          <p className="text-sm text-drama-accent uppercase tracking-widest mt-1">{aiChar.role}</p>
        </div>
        
        <div className="space-y-6">
           <div className="bg-white/5 p-4 rounded-lg border border-white/5">
             <h3 className="text-xs text-gray-400 uppercase mb-2">特征</h3>
             <p className="text-sm text-gray-200 italic">"{aiChar.traits}"</p>
           </div>

           <div className="bg-white/5 p-4 rounded-lg border border-white/5 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-drama-gold"></div>
             <h3 className="text-xs text-drama-gold uppercase mb-2 flex items-center">
               <Sparkles size={10} className="mr-1"/> 导演手记
             </h3>
             <p className="text-sm text-gray-300">
               保持觉知。留意当 {aiChar.name} 说话时你身体的感受。当你觉得已经充分表达后，随时可以结束这场剧目。
             </p>
           </div>
        </div>
      </div>

    </div>
  );
};