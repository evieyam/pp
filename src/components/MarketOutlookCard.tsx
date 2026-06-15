import React, { useState, useEffect } from "react";
import { TrendingUp, HelpCircle, RefreshCw, Zap, Award, Coins, BookOpen } from "lucide-react";
import { MarketOutlook } from "../types";
import { motion } from "motion/react";

interface MarketOutlookCardProps {
  outlook: MarketOutlook | null;
  loading: boolean;
  onRefresh: () => void;
}

export function MarketOutlookCard({ outlook, loading, onRefresh }: MarketOutlookCardProps) {
  const [loadingPhrase, setLoadingPhrase] = useState("小樂樂正在夜觀星象，研究港股脈搏...");

  const loadingPhrases = [
    "小樂樂正在夜觀星象，研究港股脈搏...",
    "正在細閱華爾街日報與各路巴菲特秘笈...",
    "大師正在計算今日恒指牛熊證分布...",
    "正向九龍城智者請教另類牛皮市必勝法...",
    "正用量子羅盤運算加密貨幣波動概率...",
    "正在茶餐廳一邊飲凍奶茶一邊寫金句..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      let counter = 0;
      interval = setInterval(() => {
        counter = (counter + 1) % loadingPhrases.length;
        setLoadingPhrase(loadingPhrases[counter]);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  if (loading) {
    return (
      <div id="outlook-loading-state" className="bg-white border-2 border-amber-100 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center space-y-4 max-w-2xl mx-auto my-6 min-h-[300px]">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-amber-100 border-t-amber-500 animate-spin"></div>
          <Zap className="w-6 h-6 text-amber-500 absolute top-5 left-5 animate-pulse" />
        </div>
        <p className="text-amber-900 font-medium animate-pulse">{loadingPhrase}</p>
        <p className="text-xs text-slate-400">「升市唔使急，好橋依家到...」</p>
      </div>
    );
  }

  if (!outlook) return null;

  // Sentiment circle colors and text colors
  const getSentimentColorScheme = (score: number) => {
    if (score >= 80) return { bg: "bg-emerald-50 text-emerald-800", stroke: "stroke-emerald-500", text: "text-emerald-600", bar: "bg-emerald-500" };
    if (score >= 60) return { bg: "bg-amber-50 text-amber-800", stroke: "stroke-amber-500", text: "text-amber-600", bar: "bg-amber-500" };
    if (score >= 40) return { bg: "bg-slate-50 text-slate-800", stroke: "stroke-slate-500", text: "text-slate-600", bar: "bg-slate-500" };
    return { bg: "bg-rose-50 text-rose-800", stroke: "stroke-rose-500", text: "text-rose-600", bar: "bg-rose-500" };
  };

  const scheme = getSentimentColorScheme(outlook.sentiment);
  // Calculate polar stroke dasharray for the gauge circle (radius 40, circumference ~251)
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (outlook.sentiment / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      id="market-outlook-workspace"
      className="max-w-4xl mx-auto my-6 bg-white border border-amber-100 rounded-2xl shadow-sm overflow-hidden"
    >
      {/* Accent Header */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 p-4 font-semibold text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-200" />
          <span className="font-display tracking-wide uppercase text-sm md:text-base">
            今日小樂樂黃金投資指引
          </span>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1 text-xs bg-white/20 hover:bg-white/30 backdrop-blur-xs px-2.5 py-1 rounded-md font-medium transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          求新方向
        </button>
      </div>

      <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Sentiment Gauge (Left item) */}
        <div id="outlook-sentiment-gauge" className="md:col-span-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-amber-50/70 pb-6 md:pb-0 md:pr-6">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">今天投資氛圍</span>
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              {/* Outer light circle */}
              <circle
                cx="72"
                cy="72"
                r="40"
                className="stroke-slate-100"
                strokeWidth="8"
                fill="transparent"
              />
              {/* Filled percentage circle */}
              <circle
                cx="72"
                cy="72"
                r="40"
                className={`${scheme.stroke} transition-all duration-1000 ease-out`}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl md:text-4xl font-extrabold text-slate-800 font-display tracking-tight">
                {outlook.sentiment}
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">
                氛圍指數
              </span>
            </div>
          </div>
          <span className={`mt-3 px-3 py-1 rounded-full text-xs font-bold ${scheme.bg}`}>
            {outlook.sentimentLabel}
          </span>
        </div>

        {/* Detailed Insights (Right item) */}
        <div id="outlook-detailed-wisdom" className="md:col-span-8 space-y-4">
          
          {/* Wisdom Quote Box */}
          <div className="bg-amber-50/50 border-l-4 border-amber-500 p-4 rounded-r-xl">
            <div className="flex items-start gap-2.5">
              <BookOpen className="w-5 h-5 text-amber-600 mt-1 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1">
                  大師今日開示
                </h4>
                <p className="text-sm md:text-base text-slate-700 italic font-medium leading-relaxed">
                  {outlook.wisdom}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Lucky Sectors */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                🍀 大利板塊 / 財路指引
              </span>
              <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                {outlook.luckySector}
              </p>
            </div>

            {/* Alternative Asset Tip */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
              <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider block mb-1">
                🪙 加密或另類叮嚀
              </span>
              <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-500" />
                {outlook.cryptoTip}
              </p>
            </div>

          </div>

        </div>

      </div>
    </motion.div>
  );
}
