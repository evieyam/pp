import React, { useState, useEffect } from "react";
import { NewsItem, NewsAnalysis, NotebookEntry } from "../types";
import { 
  Search, RefreshCw, Sparkles, BookOpen, ExternalLink, 
  ChevronRight, Calendar, AlertCircle, LayoutGrid, LayoutList, CheckCircle2, Bookmark, BookmarkCheck 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NewsFeedProps {
  onSaveToNotebook: (entry: NotebookEntry) => void;
  savedNotebookIds: string[];
}

export function NewsFeed({ onSaveToNotebook, savedNotebookIds }: NewsFeedProps) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null);
  const [isGridView, setIsGridView] = useState<boolean>(true);
  
  // Analysis state
  const [analysis, setAnalysis] = useState<NewsAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const fetchNews = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/news-proxy");
      if (!response.ok) {
        throw new Error("無法連接新聞伺服器。");
      }
      const xmlText = await response.text();
      
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, "text/xml");
      
      // Parse RSS Items
      const items = xmlDoc.getElementsByTagName("item");
      const parsedNews: NewsItem[] = [];
      
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const title = item.getElementsByTagName("title")[0]?.textContent || "無標題";
        const link = item.getElementsByTagName("link")[0]?.textContent || "#";
        const rawDesc = item.getElementsByTagName("description")[0]?.textContent || "無內容描述";
        const pubDate = item.getElementsByTagName("pubDate")[0]?.textContent || "";
        const category = item.getElementsByTagName("category")[0]?.textContent || "本地新聞";
        
        // Clean description (remove raw HTML if any)
        const cleanDesc = rawDesc.replace(/<[^>]*>/g, "").trim();
        
        // Generate simple unique ID based on title/pubDate
        const id = btoa(encodeURIComponent(title + pubDate)).substring(0, 16);
        
        parsedNews.push({ id, title, link, description: cleanDesc, pubDate, category });
      }
      
      setNews(parsedNews);
      if (parsedNews.length > 0 && !selectedItem) {
        // Automatically pre-select first item on large screen orientations
        setSelectedItem(null);
      }
    } catch (err: any) {
      console.error(err);
      setError("讀取 RSS 新聞失敗，請手動重新整理網頁！");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  // Filtered news items
  const filteredNews = news.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Trigger Little Lok-lok's AI Analysis
  const analyzeNewsItem = async (item: NewsItem) => {
    try {
      setAnalyzing(true);
      setAnalysisError(null);
      setAnalysis(null);
      setSaveSuccess(false);

      const response = await fetch("/api/analyze-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          description: item.description
        })
      });

      if (!response.ok) {
        throw new Error("小樂樂分析連線超時，請稍後重試！");
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "分析超時，可能小樂樂正於中環收風中...");
    } finally {
      setAnalyzing(false);
    }
  };

  // Select news and load its state
  const handleSelectItem = (item: NewsItem) => {
    setSelectedItem(item);
    setAnalysis(null);
    setAnalysisError(null);
    setSaveSuccess(false);
    // Auto-scroll to analysis area in small screens
    setTimeout(() => {
      document.getElementById("analysis-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  // Save specific commentary into Investment Notebook
  const handleSaveToNotebook = () => {
    if (!selectedItem || !analysis) return;
    
    const entry: NotebookEntry = {
      id: selectedItem.id,
      newsTitle: selectedItem.title,
      newsPubDate: selectedItem.pubDate,
      newsDescription: selectedItem.description,
      rating: analysis.rating,
      analysis: analysis.analysis,
      advice: analysis.advice,
      savedAt: new Date().toISOString()
    };
    
    onSaveToNotebook(entry);
    setSaveSuccess(true);
  };

  // Convert pubDate string to nicer readable localized layout
  const formatPubDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      
      const options: Intl.DateTimeFormatOptions = {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Hong_Kong'
      };
      
      return d.toLocaleDateString('zh-HK', options) + " 香港時間";
    } catch {
      return dateStr;
    }
  };

  const getRatingBadgeColor = (rating: string) => {
    if (rating.includes("極度利好") || rating.includes("看漲")) return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (rating.includes("看跌") || rating.includes("藥水")) return "bg-rose-50 text-rose-700 border-rose-200";
    return "bg-slate-50 text-slate-700 border-slate-200";
  };

  return (
    <div id="news-feed-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: News Feed Directory */}
      <div className="lg:col-span-7 space-y-4">
        
        {/* Controls, query box & stats */}
        <div className="bg-white border border-amber-100 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="w-2.5 h-6 rounded-xs bg-amber-500"></span>
              最新即時新聞及時空門
            </h2>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                <button 
                  onClick={() => setIsGridView(true)}
                  className={`p-1.5 rounded-md ${isGridView ? "bg-white text-slate-900 shadow-xs" : "text-slate-400 hover:text-slate-700"}`}
                  title="網格視圖"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setIsGridView(false)}
                  className={`p-1.5 rounded-md ${!isGridView ? "bg-white text-slate-900 shadow-xs" : "text-slate-400 hover:text-slate-700"}`}
                  title="列表視圖"
                >
                  <LayoutList className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={fetchNews}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-50 tracking-wide transition ml-auto sm:ml-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                刷新 RSS
              </button>
            </div>
          </div>

          {/* Search wrapper */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="搜尋新聞關鍵字（例如：樓市、恒指、金價、政策）..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm pl-9 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
            />
          </div>
        </div>

        {/* News Items Container */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(idx => (
              <div key={idx} className="bg-white border border-slate-100 rounded-xl p-5 animate-pulse space-y-3">
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-slate-200 rounded-sm w-1/4"></div>
                  <div className="h-3 bg-slate-200 rounded-sm w-1/5"></div>
                </div>
                <div className="h-6 bg-slate-200 rounded-sm w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded-sm w-5/6"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-100 rounded-xl p-8 text-center space-y-3 max-w-lg mx-auto">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
            <p className="text-rose-900 font-semibold">{error}</p>
            <button
              onClick={fetchNews}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-semibold transition"
            >
              重現挑戰
            </button>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center text-slate-500 max-w-lg mx-auto">
            <p className="font-semibold text-lg">無符合關鍵字的新聞</p>
            <p className="text-xs text-slate-400 mt-1">請試試其他搜尋詞，或者重設您的搜尋過濾器！</p>
          </div>
        ) : (
          <div className={isGridView ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "space-y-3"}>
            {filteredNews.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const isSaved = savedNotebookIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  id={`news-card-${item.id}`}
                  onClick={() => handleSelectItem(item)}
                  className={`bg-white border rounded-xl overflow-hidden cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? "border-amber-500 ring-2 ring-amber-500/10 shadow-md transform -translate-y-0.5"
                      : "border-slate-100 hover:border-amber-200 hover:shadow-xs"
                  }`}
                >
                  <div className="p-4 md:p-5 space-y-3 flex-1">
                    {/* Meta info header */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.pubDate ? item.pubDate.split(" ")[1] + " " + item.pubDate.split(" ")[2] + " " + item.pubDate.split(" ")[4] : "最新"}
                      </span>
                    </div>

                    {/* News Title */}
                    <h3 className="font-bold text-slate-800 text-sm md:text-base leading-snug line-clamp-2 hover:text-amber-600 transition-colors">
                      {item.title}
                    </h3>

                    {/* Brief description content */}
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Foot action bar */}
                  <div className="bg-slate-50/50 px-4 py-2.5 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1 text-amber-600">
                      點擊尋求大師分析
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    {isSaved && (
                      <span className="flex items-center gap-0.5 text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        已儲存
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Little Lok-lok's Workspace */}
      <div id="analysis-section" className="lg:col-span-5 sticky top-24">
        
        {selectedItem ? (
          <div className="bg-white border-2 border-emerald-600/20 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
            
            {/* Top news metadata */}
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-600 uppercase bg-emerald-50 px-2 py-1 rounded inline-block">
                分析對象：RTHK 本地即時港聞
              </span>
              <h3 className="font-bold text-slate-900 text-base md:text-lg leading-snug">
                {selectedItem.title}
              </h3>
              <p className="text-xs text-slate-400">
                發布時間：{formatPubDate(selectedItem.pubDate)}
              </p>
              <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-600 leading-relaxed max-h-36 overflow-y-auto mt-2">
                <strong>新聞重點：</strong>{selectedItem.description}
              </div>
              <div className="pt-2 text-right">
                <a 
                  href={selectedItem.link} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-[11px] font-medium text-amber-600 inline-flex items-center gap-0.5 hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  閱讀 RTHK 原文網頁
                </a>
              </div>
            </div>

            {/* Analysis Area */}
            <div className="space-y-4">
              
              {!analysis && !analyzing && (
                <div className="text-center py-8 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-emerald-500 overflow-hidden mx-auto flex items-center justify-center text-white text-3xl font-black shadow-md border-2 border-white animate-bounce">
                    樂
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm md:text-base">
                      這單本地大事會怎樣蝴蝶效應影響您的錢包？
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      小樂樂擁有一套荒謬但精準的「萬物皆金融、凡事看利息」投資心法。無論是街市斬雞定暴雨警告，佢都分析得出！
                    </p>
                  </div>
                  <button
                    onClick={() => analyzeNewsItem(selectedItem)}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md shadow-slate-900/10 mx-auto transition duration-200"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    請小樂樂大師指點財路！
                  </button>
                </div>
              )}

              {/* Analyzing (funny Loading state) */}
              {analyzing && (
                <div className="py-8 space-y-4 text-center">
                  <div className="relative inline-block">
                    <div className="w-16 h-16 rounded-full border-4 border-emerald-50 border-t-emerald-600 animate-spin"></div>
                    <Sparkles className="w-6 h-6 text-emerald-600 absolute top-5 left-5 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-emerald-900 font-bold text-sm animate-pulse">
                      小樂樂正在開壇做法、翻看股市圖表...
                    </p>
                    <p className="text-xs text-slate-400 italic">
                      「買股票最緊要理智，等大師算埋呢一卦...」
                    </p>
                  </div>
                </div>
              )}

              {/* Analysis output cards */}
              {analysis && !analyzing && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  {/* Rating block */}
                  <div className="flex items-center justify-between border-b border-dashed border-slate-100 pb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                      小樂樂財經評級 (Rating)：
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getRatingBadgeColor(analysis.rating)}`}>
                      {analysis.rating}
                    </span>
                  </div>

                  {/* Commentary block */}
                  <div className="bg-amber-50/40 border border-amber-100 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-widest block">
                      🔮 達人精闢解讀
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                      {analysis.analysis}
                    </p>
                  </div>

                  {/* Golden Rule advice block */}
                  <div className="bg-emerald-50/70 border border-emerald-100 p-4 rounded-xl">
                    <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-widest block mb-1">
                      💡 樂語小寄語 (Expert Advice)
                    </span>
                    <p className="text-sm font-bold text-slate-800 italic">
                      {analysis.advice}
                    </p>
                  </div>

                  {/* Saving configuration actions */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={handleSaveToNotebook}
                      disabled={saveSuccess}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 outline-none ${
                        saveSuccess 
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs shadow-emerald-500/10"
                      }`}
                    >
                      {saveSuccess ? (
                        <>
                          <BookmarkCheck className="w-4 h-4" />
                          已成功收錄於小樂樂筆記！
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" />
                          收錄於個人投資筆記簿
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => analyzeNewsItem(selectedItem)}
                      className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                      title="重算一次"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                </motion.div>
              )}

              {/* Analysis error */}
              {analysisError && (
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 text-center space-y-2.5">
                  <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
                  <p className="text-sm font-bold text-rose-900">{analysisError}</p>
                  <button
                    onClick={() => analyzeNewsItem(selectedItem)}
                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition"
                  >
                    再算一次
                  </button>
                </div>
              )}

            </div>

          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-2xl p-8 py-12 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mx-auto border border-dashed border-slate-200">
              <Sparkles className="w-8 h-8 text-slate-400 animate-pulse-soft" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">
                港聞與財路只有一線之隔
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                今天香港有咩大事發生？請在左側選取任何一則即時新聞，小樂樂會以神乎其技的角度，為你引導出意想不到的財智亮點！
              </p>
            </div>
            
            <div className="border border-amber-50 rounded-xl bg-amber-50/20 p-4.5 max-w-sm mx-auto space-y-2">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wide">
                🔥 Hot Trend 本日收風高頻词：
              </span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {["股市波動", "地產風向", "美息下調", "虛擬貨幣", "民生理財"].map((str, idx) => (
                  <span 
                    key={idx} 
                    onClick={() => {
                      setSearchQuery(str);
                    }}
                    className="text-[11px] bg-white border border-slate-200 hover:border-amber-300 px-2 py-0.5 rounded-full text-slate-600 cursor-pointer transition font-medium"
                  >
                    #{str}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
