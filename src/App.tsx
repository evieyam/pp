import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { NewsFeed } from "./components/NewsFeed";
import { MarketOutlookCard } from "./components/MarketOutlookCard";
import { AskGuru } from "./components/AskGuru";
import { Notebook } from "./components/Notebook";
import { MarketOutlook, NotebookEntry } from "./types";
import { TrendingUp, RefreshCw, Star, ArrowUpRight, Github, AlertTriangle, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("news");
  const [savedNotebook, setSavedNotebook] = useState<NotebookEntry[]>([]);
  
  // Market outlook state
  const [outlook, setOutlook] = useState<MarketOutlook | null>(null);
  const [outlookLoading, setOutlookLoading] = useState<boolean>(true);

  // Load Notebook entries from LocalStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("lok_lok_notebook");
      if (stored) {
        setSavedNotebook(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Failed to read local notebook:", err);
    }
  }, []);

  // Save Notebook entries to LocalStorage when changed
  const saveNotebookToStorage = (updatedList: NotebookEntry[]) => {
    try {
      setSavedNotebook(updatedList);
      localStorage.setItem("lok_lok_notebook", JSON.stringify(updatedList));
    } catch (err) {
      console.error("Failed to save local notebook:", err);
    }
  };

  // Add individual analysis entry
  const handleSaveToNotebook = (entry: NotebookEntry) => {
    const isDuplicate = savedNotebook.some((item) => item.id === entry.id);
    if (!isDuplicate) {
      const newList = [entry, ...savedNotebook];
      saveNotebookToStorage(newList);
    }
  };

  // Remove individual analysis entry
  const handleRemoveEntry = (id: string) => {
    const newList = savedNotebook.filter((item) => item.id !== id);
    saveNotebookToStorage(newList);
  };

  // Clear entire notebook
  const handleClearNotebook = () => {
    saveNotebookToStorage([]);
  };

  // Fetch today's expert market outlook from Gemini server
  const fetchMarketOutlook = async () => {
    try {
      setOutlookLoading(true);
      const response = await fetch("/api/market-outlook");
      if (!response.ok) {
        throw new Error("Failed to load outlook");
      }
      const data = await response.json();
      setOutlook(data);
    } catch (error) {
      console.error("Error loading market outlook:", error);
      // Fallback outlook
      setOutlook({
        sentiment: 72,
        sentimentLabel: "牛皮震盪 / 尋求突圍",
        luckySector: "高股息防守股 (公用事業及本地電訊、冰室概念)",
        wisdom: "「升市唔使急，跌市唔使泣，跟住小樂樂，投資有得執！」做好防守，多拉手制！ —— 投資達人小樂樂 💡",
        cryptoTip: "主力囤積大餅與穩定幣，少盲目槓桿，平安最緊要。"
      });
    } finally {
      setOutlookLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketOutlook();
  }, []);

  const savedIds = savedNotebook.map((item) => item.id);

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col justify-between font-sans selection:bg-amber-100 selection:text-amber-950">
      
      {/* Navigation Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Container Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 py-6 space-y-6">
        
        {/* Urgent Live Marquee / Flash Bulletin Banner (Parody Fun) */}
        <div className="bg-slate-900 text-white py-2 px-4 rounded-xl overflow-hidden flex items-center justify-between text-xs font-semibold shadow-md border border-slate-800">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-amber-400 font-bold tracking-wider uppercase">即時流動黃金語錄：</span>
          </div>
          <div className="flex-1 overflow-hidden relative mx-6 h-5 hidden sm:block">
            <div className="absolute whitespace-nowrap animate-pulse-soft text-slate-300">
              {outlook?.wisdom || "升市唔使急，跌市唔使泣，跟住小樂樂，投資有得執！"}
            </div>
          </div>
          <div className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            100% 智商加持
          </div>
        </div>

        {/* Tab view routes */}
        <div id="content-views">
          <AnimatePresence mode="wait">
            {activeTab === "news" && (
              <motion.div
                key="news-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                <div className="space-y-6">
                  {/* Embedded high-level insight summary directly visible */}
                  <div className="bg-gradient-to-r from-amber-500/10 to-emerald-500/10 border border-amber-500/20 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="space-y-1 text-center md:text-left">
                      <div className="flex items-center gap-1.5 justify-center md:justify-start">
                        <TrendingUp className="w-5 h-5 text-amber-600" />
                        <h3 className="font-bold text-slate-800 text-base">小樂樂大師市場提示：今日焦點板塊為「{outlook?.luckySector || "載入中..."}」</h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        點擊下方新聞卡片，讓小樂樂用「蝴蝶效應」幫你剖析對股市、匯率嘅獨特衝擊！
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("outlook")}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition shadow-xs flex items-center gap-1"
                    >
                      閱讀完整指引
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <NewsFeed 
                    onSaveToNotebook={handleSaveToNotebook} 
                    savedNotebookIds={savedIds} 
                  />
                </div>
              </motion.div>
            )}

            {activeTab === "outlook" && (
              <motion.div
                key="outlook-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                <div className="space-y-4">
                  <div className="text-center max-w-xl mx-auto space-y-1">
                    <h2 className="text-2xl font-black text-slate-800 font-display">大市黃金指引</h2>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      小樂樂親自夜觀星象，結合金磚行情、茶餐廳凍奶茶經濟指數、與中環寫字樓空置率，計算出的極具香港特色大市指引。
                    </p>
                  </div>

                  <MarketOutlookCard 
                    outlook={outlook} 
                    loading={outlookLoading} 
                    onRefresh={fetchMarketOutlook} 
                  />
                </div>
              </motion.div>
            )}

            {activeTab === "ask" && (
              <motion.div
                key="ask-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                <AskGuru />
              </motion.div>
            )}

            {activeTab === "notebook" && (
              <motion.div
                key="notebook-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                <Notebook 
                  entries={savedNotebook} 
                  onRemoveEntry={handleRemoveEntry} 
                  onClearNotebook={handleClearNotebook} 
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* Aesthetic Footer & Legal Claim */}
      <footer className="bg-slate-900 border-t-2 border-amber-400 py-8 px-4 md:px-8 text-slate-400 text-xs text-center mt-12 space-y-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-left md:text-center">
          
          <div className="space-y-1 text-center md:text-left">
            <h4 className="font-extrabold text-white text-sm font-display tracking-wide uppercase">
              投資達人小樂樂 每日新聞
            </h4>
            <p className="text-[11px] text-slate-500">
              智選本地港聞，打破金融與生活理財之牆。香港人專屬的幽默財商指南。
            </p>
          </div>

          <div className="flex justify-center flex-wrap gap-4 text-[11px] font-semibold">
            <button onClick={() => setActiveTab("news")} className="hover:text-amber-400 transition">星級即時新聞</button>
            <button onClick={() => setActiveTab("outlook")} className="hover:text-amber-400 transition">大市星象</button>
            <button onClick={() => setActiveTab("ask")} className="hover:text-amber-400 transition">諮詢大師</button>
            <button onClick={() => setActiveTab("notebook")} className="hover:text-amber-400 transition">投資筆記簿</button>
          </div>

          <div className="text-center md:text-right text-[11px] space-y-1">
            <p className="font-mono text-slate-500">
              © {new Date().getFullYear()} Little Lok-lok Analytics. All rights reserved.
            </p>
            <p className="text-[10px] text-emerald-500 font-mono font-medium">
              Powered by Google Gemini 3.5 & RTHK
            </p>
          </div>

        </div>

        <div className="max-w-3xl mx-auto pt-6 border-t border-slate-800 text-[10px] text-slate-500 leading-relaxed space-y-1.5 text-center">
          <div className="flex justify-center text-amber-500 gap-1 font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>【友情免責聲明：請理性投資】</span>
          </div>
          <p>
            「投資達人小樂樂」所提供之所有內容、新聞評級、蝴蝶效應分析及口頭金句，均屬結合 AI 計算之幽默風趣理財教育及喜劇性創作，並不構成任何實質之金融資產買賣要約、投資建議、亦不代表招攬投標。
          </p>
          <p>
            股市有風浪波濤，入市前請自行諮詢持牌合規之獨立財務顧問。高風險高回報，買賣股票請理性去槓桿。
          </p>
        </div>
      </footer>

    </div>
  );
}
