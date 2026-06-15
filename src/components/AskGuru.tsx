import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, HelpCircle, Sparkles, MessageSquare, AlertCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function AskGuru() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      role: "guru",
      text: "喂老友！「升市唔使急，跌市唔使泣，跟住小樂樂，投資有得執！」💰\n\n我係你嘅全天候財經老友兼投資達人小樂樂。不論你想問點樣理財理出財富自由、港股美股點部署、Bitcoin係咪智商稅，定係想知茶餐廳凍奶茶點反映通脹，即管開口！我用最浮誇但最理性嘅邏輯解答你！",
      timestamp: new Date().toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })
    }
  ]);

  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const presetQuestions = [
    { text: "我想月入三萬，點先可以最快財富自由？", preview: "財富自由戰略" },
    { text: "港股依家算唔算割韭菜？定係入市黃金期？", preview: "解剖恒股" },
    { text: "虛擬貨幣同美股邊樣更適合長線投資？", preview: "幣圈 vs 美股" },
    { text: "今日連買凍奶茶都要加兩蚊，點抵抗通脹？", preview: "日常理財抗通脹" }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);
    setError(null);

    try {
      // Map history for API
      const apiHistory = messages.map(m => ({
        role: m.role === "user" ? "user" : "model",
        text: m.text
      }));

      const response = await fetch("/api/ask-guru", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: textToSend,
          history: apiHistory
        })
      });

      if (!response.ok) {
        throw new Error("小樂樂似乎信號接收不良，去咗中環飲茶。請稍後再試！");
      }

      const data = await response.json();
      
      const responseMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "guru",
        text: data.answer || "唔好意思，我打咗個喊路，聽唔清你講咩。再問一次？",
        timestamp: new Date().toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages(prev => [...prev, responseMsg]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "網絡有些許小風波，請再試試！");
    } finally {
      setLoading(false);
    }
  };

  const handlePresetClick = (q: string) => {
    handleSendMessage(q);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: "welcome-msg",
        role: "guru",
        text: "哈，重頭嚟過！繼續同你講財經。有咩新風吹、新板塊，或者你輸咗錢想搵我傾計？即管問，大師喺度！",
        timestamp: new Date().toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setError(null);
  };

  return (
    <div id="ask-guru-workspace" className="max-w-4xl mx-auto my-4 bg-white border border-amber-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[650px]">
      
      {/* Header bar */}
      <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-sm">
            樂
          </div>
          <div>
            <h3 className="font-bold text-sm md:text-base font-display">達人解惑 Q&A 互動空間</h3>
            <p className="text-[10px] text-slate-400">小樂樂 24/7 全天候線上面授投資真理</p>
          </div>
        </div>

        <button 
          onClick={handleResetChat}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition flex items-center gap-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          重置密談
        </button>
      </div>

      {/* Message feed area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/50 space-y-4">
        
        {messages.map((msg) => {
          const isGuru = msg.role === "guru";
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 max-w-[85%] ${isGuru ? "" : "ml-auto flex-row-reverse"}`}
            >
              {/* Profile Avatar circle */}
              <div 
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 select-none ${
                  isGuru 
                    ? "bg-slate-900 text-amber-400 border border-slate-800"
                    : "bg-emerald-600 text-white"
                }`}
              >
                {isGuru ? "樂" : "我"}
              </div>

              {/* Speech bubble */}
              <div className="space-y-1">
                <div 
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-xs ${
                    isGuru
                      ? "bg-white text-slate-800 border border-slate-100 rounded-tl-xs"
                      : "bg-slate-900 text-white rounded-tr-xs"
                  }`}
                >
                  {msg.text}
                </div>
                <div className={`text-[10px] text-slate-400 font-mono ${isGuru ? "text-left" : "text-right"}`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading bubble with animated text (funny) */}
        {loading && (
          <div className="flex items-start gap-2.5 max-w-[80%]">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-black text-xs border border-slate-800 anim-pulse">
              樂
            </div>
            <div className="bg-white text-slate-800 border border-slate-100 p-3.5 rounded-2xl rounded-tl-xs shadow-xs space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-amber-800 font-semibold mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                小樂樂計算機瘋狂運算中...
              </div>
              <div className="flex gap-1 py-1">
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-center gap-2 max-w-md mx-auto text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset prompt helper grid */}
      {messages.length === 1 && (
        <div id="presets-container" className="bg-white border-t border-slate-200/50 p-4 space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            💭 試吓以下熱門黃金問題，一鍵引導理財靈感：
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {presetQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handlePresetClick(q.text)}
                className="p-2.5 text-left border border-slate-100 hover:border-amber-300 bg-slate-50 hover:bg-white rounded-xl text-xs font-semibold text-slate-700 transition duration-150 flex flex-col justify-between hover:shadow-xs shadow-slate-900/5 h-[64px]"
              >
                <span className="text-[10px] text-amber-700 font-bold uppercase">{q.preview}</span>
                <span className="line-clamp-1">{q.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input textbox bar */}
      <div className="bg-white p-4 border-t border-slate-100">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            placeholder={loading ? "請等等，大師解答緊..." : "請輸入關於港聞、美息、個人理財、槓桿、樓市避險等疑難..."}
            className="flex-1 text-sm px-4 py-3 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="p-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-xl transition duration-150 flex items-center justify-center shadow-md shadow-slate-900/10 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
