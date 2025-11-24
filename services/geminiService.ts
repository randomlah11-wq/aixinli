import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Character, Message, RoleType, AnalysisResult } from "../types";

// Initialize GenAI Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a response from the AI Actor (the counter-party in the psychodrama).
 */
export const generateActorResponse = async (
  history: Message[],
  userChar: Character,
  aiChar: Character,
  theme: string,
  lastUserMessage: string
): Promise<{ text: string; emotion: string }> => {
  
  const model = "gemini-2.5-flash";
  
  const systemInstruction = `
    你正在参与一场心理角色扮演（心理剧）。
    角色：你扮演 "${aiChar.name}"，你是用户的 ${aiChar.role}。
    你的性格特征：${aiChar.traits}。
    场景/主题是：${theme}。
    用户扮演： "${userChar.name}" (${userChar.role})。
    
    指令：
    1. 完全进入角色。不要打破第四面墙。
    2. 根据你的性格设定，自然地回应用户。
    3. 你的目标是帮助用户探索关系动态，即使这意味着如果符合你的人设，你要表现得困难、沉默或情绪化。
    4. 保持对话口语化（除非触发独白，否则通常在3-4句以内）。
    5. 识别你在这次回应中传达的主要情绪。
    6. 请使用中文进行对话。
    
    输出 JSON 格式：
    {
      "text": "你的口语回应",
      "emotion": "主要情绪 (例如：防御、充满爱意、冷漠、愤怒)"
    }
  `;

  const chat = ai.chats.create({
    model: model,
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          emotion: { type: Type.STRING }
        },
        required: ["text", "emotion"]
      }
    }
  });

  // Convert our Message history to Gemini format if needed, 
  // but for simplicity in this chat session, we'll just feed the context via system instruction 
  // and the prompt, or maintain a simple history string if the chat object doesn't persist (it does).
  // Since we create a NEW chat each time for statelessness in this simple service, 
  // we construct the prompt with recent context.
  
  const contextPrompt = history.slice(-6).map(m => 
    `${m.sender === RoleType.USER ? userChar.name : aiChar.name}: ${m.content}`
  ).join('\n');

  const fullPrompt = `
    最近的对话上下文:
    ${contextPrompt}
    
    用户 (${userChar.name}) 刚才说: "${lastUserMessage}"
    
    请作为 ${aiChar.name} 回应。
  `;

  try {
    const result = await chat.sendMessage({ message: fullPrompt });
    const responseText = result.text;
    if (!responseText) throw new Error("Empty response from AI");
    return JSON.parse(responseText);
  } catch (error) {
    console.error("Gemini Actor Error:", error);
    return { text: "...", emotion: "平淡" };
  }
};

/**
 * The "Director" analyzes the entire session to provide psychological insights.
 */
export const analyzeDramaSession = async (
  messages: Message[],
  userChar: Character,
  aiChar: Character,
  theme: string
): Promise<AnalysisResult> => {

  const model = "gemini-2.5-flash"; // Capable enough for analysis

  const transcript = messages.map(m => 
    `[${m.timestamp}] ${m.sender === RoleType.USER ? userChar.name : aiChar.name} (${m.emotion || 'Neutral'}): ${m.content}`
  ).join('\n');

  const prompt = `
    分析以下心理剧对话记录。
    主题：${theme}
    用户角色：${userChar.name} (${userChar.role})
    对方角色：${aiChar.name} (${aiChar.role}) 特征：${aiChar.traits}

    对话记录：
    ${transcript}

    任务：为用户提供心理分析。重点关注关系模式、投射和情感需求。请用中文回答。
    
    返回符合此结构的 JSON：
    {
      "emotionalPattern": "总结对话中情绪的变化过程。",
      "hiddenNeeds": "用户潜意识中似乎在寻求什么。",
      "communicationBlindSpots": "用户在沟通方式上可能忽略了什么。",
      "healingSuggestions": ["可行的建议 1", "可行的建议 2", "可行的建议 3"],
      "emotionalScore": 0 到 100 (100 为极度强烈/波动，0 为平淡),
      "chartData": [
        { "name": "开始", "intensity": number (0-10), "label": "初始状态" },
        { "name": "中段", "intensity": number (0-10), "label": "冲突/连接高峰" },
        { "name": "结束", "intensity": number (0-10), "label": "解决状态" }
      ]
    }
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      emotionalPattern: { type: Type.STRING },
      hiddenNeeds: { type: Type.STRING },
      communicationBlindSpots: { type: Type.STRING },
      healingSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
      emotionalScore: { type: Type.NUMBER },
      chartData: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            intensity: { type: Type.NUMBER },
            label: { type: Type.STRING }
          }
        }
      }
    }
  };

  try {
    const result = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const text = result.text;
    if (!text) throw new Error("No analysis generated");
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Director Error:", error);
    return {
      emotionalPattern: "无法进行分析。",
      hiddenNeeds: "未知",
      communicationBlindSpots: "未知",
      healingSuggestions: ["请自行回顾对话。"],
      emotionalScore: 50,
      chartData: []
    };
  }
};