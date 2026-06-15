import React, { useState } from "react";
import { NotebookEntry } from "../types";
import { 
  Trash2, Search, BookOpen, Calendar, ChevronRight, Copy, Check, Download, Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NotebookProps {
  entries: NotebookEntry[];
  onRemoveEntry: (id: string) => void;
  onClearNotebook: () => void;
}

export function Notebook({ entries, onRemoveEntry, onClearNotebook }: NotebookProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeEntryId, setActiveEntryId] = useState<string | null>(
    entries.length > 0 ? entries[0].id : null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter entries
  const filteredEntries = entries.filter(
    (e) =>
      e.newsTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.analysis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.advice.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeEntry = entries.find((e) => e.id === activeEntryId) || filteredEntries[0] || null;

  const handleCopyAdvice = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleBackupNotebook = () => {
    if (entries.length === 0) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(entries, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `小樂樂每日新聞_智選筆記_${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getRatingBadgeColor = (rating: string) => {
    if (rating.includes("極度利好") || rating.includes("看漲")) return "bg-emerald-50 text-emerald-800 border-emerald-200";
    if (rating.includes("看跌") || rating.includes("藥水")) return "bg-rose-50 text-rose-800 border-rose-200";
    return "bg-slate-50 text-slate-800 border-slate-200";
  };

  const formatSavedAt = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("zh-HK", {
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }) + " 香港存檔";
    } catch {
      return isoString;
    }
  };

  return (
    <div id="notebook-workspace" className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      
      {/* Index list of entries (Left Pane) */}
      <div className="md:col-span-5 space-y-4">
        
        {/* Box search, clear and stats header */}
        <div className="bg-white border border-amber-100 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              筆記清單 ({filteredEntries.length})
            </h3>
            
            {entries.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={handleBackupNotebook}
                  className="p-1 px-2 border border-slate-200 hover:border-slate-300 rounded text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-white transition flex items-center gap-1"
                  title="匯出備份 JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  備份
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("確定要清空所有已儲存的生活理財筆記嗎？這將不可逆轉！")) {
                      onClearNotebook();
                    }
                  }}
                  className="p-1 px-2 border border-rose-100 hover:border-rose-200 rounded text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition"
                >
                  清空
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="搜尋筆記標題、大師金句..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
            />
          </div>
        </div>

        {/* Index of entries card stack */}
        {entries.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-8 py-12 text-center text-slate-400 space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full border border-slate-200 border-dashed bg-slate-50 flex items-center justify-center text-slate-300 mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-700">筆記簿目前空空如也</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                喺「星級新聞」網頁點擊任何新聞，讓小樂樂分析後，點擊「收錄於筆記」，洞察真知灼見就會喺呢度自動存檔。
              </p>
            </div>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="bg-slate-50 p-8 text-center text-slate-400 rounded-xl border border-dashed border-slate-200">
            沒有找不到的關鍵字。試試別的詞彙！
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredEntries.map((entry) => {
              const isActive = activeEntry?.id === entry.id;
              return (
                <div
                  key={entry.id}
                  onClick={() => setActiveEntryId(entry.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                    isActive
                      ? "bg-white border-amber-500 shadow-sm ring-2 ring-amber-500/10"
                      : "bg-white border-slate-100 hover:border-amber-200 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-start gap-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getRatingBadgeColor(entry.rating)}`}>
                        {entry.rating}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">
                        {formatSavedAt(entry.savedAt)}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-xs md:text-sm line-clamp-1 leading-snug">
                      {entry.newsTitle}
                    </h4>

                    <p className="text-[11px] text-slate-500 line-clamp-1 italic">
                      {entry.advice}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Entry viewer Pane (Right Pane) */}
      <div className="md:col-span-7">
        
        {activeEntry ? (
          <motion.div
            key={activeEntry.id}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-amber-100 rounded-2xl p-6 shadow-xs space-y-6"
          >
            
            {/* Header info */}
            <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100">
                  小樂樂獨家收錄
                </span>
                <h2 className="font-black text-slate-900 text-lg md:text-xl leading-snug">
                  {activeEntry.newsTitle}
                </h2>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  新聞原發布：{activeEntry.newsPubDate || "即時港聞"}
                </p>
              </div>

              <button
                onClick={() => {
                  if (window.confirm("確認要把這則大師精選筆記刪除嗎？")) {
                    onRemoveEntry(activeEntry.id);
                  }
                }}
                className="p-2 border border-slate-100 hover:border-rose-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-xl transition"
                title="刪除這則筆記"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Original summary scrollbox of news */}
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                📰 新聞故事重點：
              </span>
              <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed max-h-24 overflow-y-auto">
                {activeEntry.newsDescription}
              </p>
            </div>

            {/* Analysis card details */}
            <div className="space-y-4">
              
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  大師評級指數：
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getRatingBadgeColor(activeEntry.rating)}`}>
                  {activeEntry.rating}
                </span>
              </div>

              {/* Little Lok-lok detailed analysis and advice */}
              <div className="p-4 rounded-xl bg-amber-50/30 border border-amber-100/70 space-y-2">
                <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-widest block">
                  🔮 大師金融蝴蝶效應分析：
                </span>
                <p className="text-sm text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                  {activeEntry.analysis}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100/70 relative">
                <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-widest block mb-1">
                  💡 贈言投資哲學黃金法則：
                </span>
                <p className="text-sm font-bold text-slate-800 italic leading-relaxed pr-8">
                  {activeEntry.advice}
                </p>
                
                {/* Copy advice */}
                <button
                  onClick={() => handleCopyAdvice(activeEntry.id, activeEntry.advice)}
                  className="absolute right-3.5 top-3.5 p-1.5 rounded-lg bg-white/70 hover:bg-white text-slate-500 hover:text-slate-800 border border-slate-200/50 transition"
                  title="複製金句及去槓桿提醒"
                >
                  {copiedId === activeEntry.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

            </div>

            <div className="text-[11px] font-mono text-slate-400 bg-slate-50 p-2.5 text-center rounded-lg flex items-center justify-center gap-1">
              <Info className="w-3.5 h-3.5 text-emerald-600" />
              筆記存檔時間為：{new Date(activeEntry.savedAt).toLocaleString()}
            </div>

          </motion.div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
            <BookOpen className="w-12 h-12 text-slate-300 mb-3 animate-pulse-soft" />
            <h3 className="font-bold text-slate-700">尚未選擇任何存檔筆記</h3>
            <p className="text-xs text-slate-400 mt-1">請在左側清單中點擊一份筆記來詳閱、匯出或刪除！</p>
          </div>
        )}

      </div>

    </div>
  );
}
